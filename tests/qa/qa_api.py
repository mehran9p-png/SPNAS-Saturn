"""Black-box acceptance checks against an isolated, local Nova Market instance."""
import contextlib
import http.cookiejar
import json
import os
from pathlib import Path
import socket
import shutil
import sqlite3
import subprocess
import tempfile
import time
import urllib.error
import urllib.request
from urllib.parse import urlparse
import uuid

ROOT = Path(__file__).resolve().parents[2]

class Client:
    def __init__(self, base):
        assert urlparse(base).hostname in ('127.0.0.1', 'localhost')
        self.base = base
        self.cookies = http.cookiejar.CookieJar()
        self.http = urllib.request.build_opener(urllib.request.ProxyHandler({}), urllib.request.HTTPCookieProcessor(self.cookies))
        self.csrf = ''

    def req(self, method, path, body=None, csrf=True):
        headers = {'Accept':'application/json'}
        if method not in ('GET','HEAD'):
            headers['Origin'] = self.base
        if csrf and self.csrf:
            headers['X-CSRF-Token'] = self.csrf
        if body is not None:
            headers['Content-Type'] = 'application/json'
        data = json.dumps(body).encode() if body is not None else (b'' if method in ('POST','PATCH') else None)
        req = urllib.request.Request(self.base+path, data, method=method, headers=headers)
        try:
            resp = self.http.open(req, timeout=5)
        except urllib.error.HTTPError as error:
            resp = error
        with resp:
            raw = resp.read()
            result = json.loads(raw) if raw and 'json' in resp.headers.get('Content-Type','') else {}
            if isinstance(result, dict) and result.get('csrfToken'):
                self.csrf = result['csrfToken']
            return resp.status, result

    def ok(self, method, path, body=None):
        code, result = self.req(method,path,body)
        assert 200 <= code < 300, (method,path,code,result)
        return result

    def rejected(self, method, path, body=None, expected=(401,403,404), csrf=True):
        code, result = self.req(method,path,body,csrf=csrf)
        assert code in expected, (method,path,code,result)

@contextlib.contextmanager
def local_server(mode='demo', admin=False, production=False, restore=None, backup_to=None, samples=False):
    """Start server on ephemeral loopback port with fresh DB; never contact PSPs."""
    with tempfile.TemporaryDirectory(prefix='nova-qa-') as folder:
        if restore:
            shutil.copyfile(restore, Path(folder)/'store.sqlite')
        with socket.socket() as sock:
            sock.bind(('127.0.0.1', 0))
            port = sock.getsockname()[1]
        env = os.environ.copy()
        env.update(HOST='127.0.0.1', PORT=str(port), DATA_DIR=folder,
                   NODE_ENV='production' if production else 'test', PAYMENT_MODE=mode)
        base = f'http://127.0.0.1:{port}'
        env['PUBLIC_ORIGIN'] = 'https://nova.example.test' if production else base
        if samples:
            env.update(DATA_DIR=str(Path(folder)/'data-preview'),CATALOG_CONFIRMED='0')
            subprocess.run(['node','scripts/sample-offers.mjs'],cwd=ROOT,env=env,check=True)
        if admin:
            setup_admin(env)
        with open(Path(folder)/'process.log', 'w+') as log:
            proc = subprocess.Popen(['node', 'server.mjs'], cwd=ROOT, env=env, stdout=log, stderr=subprocess.STDOUT)
            try:
                for _ in range(100):
                    if proc.poll() is not None:
                        break
                    try:
                        Client(base).ok('GET','/api/bootstrap')
                        break
                    except (OSError,ValueError,AssertionError):
                        time.sleep(.06)
                else:
                    raise RuntimeError('server did not become ready')
                if proc.poll() is not None:
                    log.seek(0)
                    raise RuntimeError('server exited: '+log.read())
                yield base
                if backup_to:
                    subprocess.run(['node','scripts/backup.mjs',str(backup_to)],cwd=ROOT,env=env,check=True,timeout=15)
            finally:
                proc.terminate()
                try:
                    proc.wait(4)
                except subprocess.TimeoutExpired:
                    proc.kill()
                    proc.wait()

EMAIL = 'nova-qa-admin@example.test'
PASSWORD = 'Acceptance fixture only! 6732'

def setup_admin(env):
    command = os.environ.get('NOVA_QA_ADMIN_CMD')
    if command:
        import shlex
        args = shlex.split(command)
    else:
        args = ['node','scripts/admin.mjs','create-admin','--email',EMAIL,'--name','مدیر آزمایشی']
    subprocess.run(args,cwd=ROOT,env={**env,'ADMIN_EMAIL':EMAIL,'ADMIN_NAME':'QA Manager','NOVA_ADMIN_PASSWORD':PASSWORD},input=PASSWORD+'\n',text=True,check=True)

def tenant(base, tag):
    c = Client(base)
    before = c.ok('GET','/api/bootstrap')
    assert before['user'] is None
    assert c.csrf
    created = c.ok('POST','/api/register',{'name':'کاربر آزمون '+tag,'email':f'qa-{tag}@example.test','password':PASSWORD})
    assert created['user']['email']==f'qa-{tag}@example.test'
    assert created['user']['role'] != 'admin'
    assert c.ok('GET','/api/session')['user']['email']==created['user']['email']
    return c, before

def first_variant(boot):
    result = next(v for p in boot['products'] for v in p['variants'] if v.get('active', True))
    assert isinstance(result['price'],int) and result['price']>0
    return result

def order_request(v, n=2, key=None):
    return {'items':[{'variantId':v['id'],'quoteVersion':v['quoteVersion'],'quantity':n}],'expectedTotal':v['price']*n,'idempotencyKey':key or str(uuid.uuid4())}

def check_demo(base, admin=False):
    u, bootstrap = tenant(base,'one')
    other, _ = tenant(base,'two')
    assert len(bootstrap['categories']) == 4
    assert not {'console','mobile','pc','xbox'}.intersection(c['slug'] for c in bootstrap['categories'])
    assert len(bootstrap['products']) == 10
    assert bootstrap['articles']
    assert len(next(p for p in bootstrap['products'] if p['slug']=='chatgpt')['variants']) == 1
    assert sum(len(p['variants']) for p in bootstrap['products'])==8
    p0 = next(p for p in bootstrap['products'] if p['variants'])
    review_path = f"/api/products/{p0['id']}/reviews"
    assert u.ok('POST',review_path,{'rating':4,'body':'دیدگاه آزمایشی برای بررسی فرایند تأیید مدیر.'})['status']=='pending'
    assert u.ok('GET',review_path)['reviews']==[]
    v = first_variant(bootstrap)
    u.rejected('POST','/api/orders',order_request(v,0),(400,422))
    req = order_request(v)
    u.rejected('POST','/api/orders',{**order_request(v),'expectedTotal':1},(409,422))
    u.rejected('POST','/api/orders',req,(400,403),csrf=False)
    payload = u.ok('POST','/api/orders',req)['order']
    oid = payload['id']
    assert payload['status']=='pending_payment'
    assert payload['total']==2*v['price']
    assert payload['items'][0]['unitPrice']==v['price']
    assert u.ok('POST','/api/orders',req)['order']['id']==oid
    u.rejected('POST','/api/orders',order_request(v,3,req['idempotencyKey']),(409,422))
    assert len(u.ok('GET','/api/orders')['orders'])==1
    assert other.ok('GET','/api/orders')['orders']==[]
    other.rejected('GET',f'/api/orders/{oid}')
    other.rejected('POST',f'/api/orders/{oid}/cancel',{})
    u.rejected('GET','/api/admin/summary')
    u.ok('POST',f'/api/orders/{oid}/payment',{})
    paid = u.ok('GET',f'/api/orders/{oid}')['order']
    u.rejected('POST',f'/api/orders/{oid}/cancel',{},(409,422))
    assert paid['status']=='paid' and paid['paymentMode']=='demo', paid
    assert paid['total']==payload['total']
    cancelled = u.ok('POST','/api/orders',order_request(v,1))['order']
    u.ok('POST',f"/api/orders/{cancelled['id']}/cancel",{})
    assert u.ok('GET',f"/api/orders/{cancelled['id']}")['order']['status']=='cancelled'
    ticket = u.ok('POST','/api/tickets',{'subject':'سؤال درباره سفارش','message':'پیام آزمایشی فقط برای بررسی جریان پشتیبانی.'})['ticket']
    tid = ticket['id']
    assert len(u.ok('GET','/api/tickets')['tickets'])==1
    assert other.ok('GET','/api/tickets')['tickets']==[]
    other.rejected('GET',f'/api/tickets/{tid}')
    assert u.ok('GET',f'/api/tickets/{tid}')['ticket']['messages']
    u.ok('POST',f'/api/tickets/{tid}/replies',{'message':'اطلاعات بیشتر برای بررسی.'})
    assert len(u.ok('GET',f'/api/tickets/{tid}')['ticket']['messages'])==2
    if admin:
        a = Client(base)
        a.ok('GET','/api/session')
        assert a.ok('POST','/api/login',{'email':EMAIL,'password':PASSWORD})['user']['role']=='admin'
        a.ok('GET','/api/admin/summary')
        assert any(o['id']==oid for o in a.ok('GET','/api/admin/orders')['orders'])
        assert any(t['id']==tid for t in a.ok('GET','/api/admin/tickets')['tickets'])
        a.ok('PATCH',f'/api/admin/orders/{oid}',{'status':'processing'})
        a.ok('POST',f'/api/admin/tickets/{tid}/replies',{'message':'پاسخ آزمایشی پشتیبان.'})
        assert u.ok('GET',f'/api/orders/{oid}')['order']['status']=='processing'
        assert len(u.ok('GET',f'/api/tickets/{tid}')['ticket']['messages'])==3
        reviews = a.ok('GET','/api/admin/reviews')['reviews']
        rv = next(r for r in reviews if r['productId']==p0['id'])
        assert rv['status']=='pending'
        a.ok('PATCH',f"/api/admin/reviews/{rv['id']}",{'status':'approved'})
        public_review = u.ok('GET',review_path)['reviews'][0]
        assert public_review['rating']==4 and 'name' not in public_review and 'email' not in public_review and 'userId' not in public_review
        a.ok('PATCH',f"/api/admin/variants/{v['id']}",{'price':v['price']+1000})
        assert u.ok('GET',f'/api/orders/{oid}')['order']['total']==payload['total']
        u.rejected('POST','/api/orders',order_request(v,1),(409,422))
        assert u.ok('POST','/api/orders',req)['order']['id']==oid
    u.ok('POST','/api/logout',{})
    u.rejected('GET','/api/orders')
    u.ok('POST','/api/login',{'email':'qa-one@example.test','password':PASSWORD})
    newpass = 'Second synthetic password 6162!'
    visitor = Client(base)
    visitor.ok('GET','/api/session')
    visitor.ok('POST','/api/login',{'email':'qa-one@example.test','password':PASSWORD})
    u.ok('POST','/api/account/password',{'currentPassword':PASSWORD,'newPassword':newpass})
    visitor.rejected('GET','/api/orders')
    u.ok('POST','/api/logout',{})
    u.rejected('POST','/api/login',{'email':'qa-one@example.test','password':PASSWORD},(401,))
    assert u.ok('POST','/api/login',{'email':'qa-one@example.test','password':newpass})['user']['email']=='qa-one@example.test'

def check_disabled(base):
    u, boot = tenant(base,'disabled')
    assert boot['settings']['paymentMode']=='disabled'
    assert boot['settings']['checkoutEnabled'] is False
    oid = u.ok('POST','/api/orders',order_request(first_variant(boot),1))['order']['id']
    u.rejected('POST',f'/api/orders/{oid}/payment',{},(400,403,409,422,503))
    assert u.ok('GET',f'/api/orders/{oid}')['order']['status']=='pending_payment'

def check_config_fail_closed():
    code = "import {config} from './server/config.mjs'; config();"
    for env in (
        {'NODE_ENV':'production','PAYMENT_MODE':'demo','PUBLIC_ORIGIN':'https://nova.example.test'},
        {'NODE_ENV':'production','PAYMENT_MODE':'disabled','PUBLIC_ORIGIN':'http://127.0.0.1:3000'},
        {'NODE_ENV':'test','HOST':'0.0.0.0','PAYMENT_MODE':'demo','PUBLIC_ORIGIN':'http://127.0.0.1:3000'},
    ):
        result = subprocess.run(['node','--input-type=module','-e',code],cwd=ROOT,env={**os.environ,**env},capture_output=True,timeout=10)
        assert result.returncode != 0, env

if __name__ == '__main__':
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument('--admin', action='store_true',help='create a disposable admin fixture')
    args = parser.parse_args()
    check_config_fail_closed()
    print('PASS: production/demo and insecure production origin rejected')
    with tempfile.TemporaryDirectory(prefix='nova-qa-backup-') as temp:
        backup_to = Path(temp)/'backup.sqlite'
        with local_server('demo',admin=args.admin,backup_to=backup_to) as base:
            check_demo(base,admin=args.admin)
            print('PASS: catalog, session, CSRF, order/ticket ownership, total, idempotency, demo payment, cancellation, tickets, password/session rotation, review queue' + (', admin and moderation' if args.admin else ''))
        assert backup_to.stat().st_mode & 0o777 == 0o600
        with sqlite3.connect(backup_to) as db:
            assert db.execute('PRAGMA integrity_check').fetchone()==('ok',)
            assert db.execute('SELECT count(*) FROM orders').fetchone()==(2,)
        with local_server('demo',restore=backup_to) as base:
            restored = Client(base)
            restored.ok('GET','/api/session')
            restored.ok('POST','/api/login',{'email':'qa-one@example.test','password':'Second synthetic password 6162!'})
            assert len(restored.ok('GET','/api/orders')['orders'])==2
        print('PASS: private live SQLite backup + isolated restore + restored login and orders')
    with local_server('disabled') as base:
        check_disabled(base)
        print('PASS: disabled payment is rejected and leaves order unpaid')
    with local_server('disabled',production=True) as base:
        response = urllib.request.build_opener(urllib.request.ProxyHandler({})).open(base+'/api/bootstrap',timeout=5)
        with response:
            cookie=response.headers['Set-Cookie']
            assert all(x in cookie for x in ('HttpOnly','Secure','SameSite=Lax'))
            assert response.headers['Strict-Transport-Security']
            assert json.load(response)['settings']['checkoutEnabled'] is False
        print('PASS: production emits Secure session cookie + HSTS, blocks unconfirmed catalog checkout')
