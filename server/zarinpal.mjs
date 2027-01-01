// https://www.zarinpal.com/docs/paymentGateway/connectToGateway.html
const host = 'payment.zarinpal.com';
const base = 'https://' + host + '/pg/';
function rials(order) {
  const amount = order.total * 10;
  if (!Number.isSafeInteger(amount) || amount <= 0) throw Error('Invalid rial amount');
  return amount;
}

export function zarinpal(allowedHost, merchant, send = fetch) {
  if (allowedHost !== host || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(merchant || ''))
    throw Error('Configure PAYMENT_ALLOWED_HOST and ZARINPAL_MERCHANT_ID');
  async function post(operation, payload) {
    const response = await send(base + 'v4/payment/' + operation + '.json', {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(12000),
      headers: {'content-type':'application/json',accept:'application/json'},
      body: JSON.stringify({merchant_id:merchant,...payload})
    });
    if (!response.ok) throw Error('Gateway unavailable');
    return response.json();
  }
  return {
    async createPayment(order,{callbackUrl}) {
      const {data} = await post('request', {amount:rials(order),currency:'IRR',
        callback_url:callbackUrl,description:'پرداخت سفارش ' + order.number});
      if (data?.code !== 100 || !/^A[a-zA-Z0-9]{35}$/.test(data.authority)) throw Error('Unconfirmed payment request');
      return {authority:data.authority,redirectUrl:base+'StartPay/'+data.authority};
    },
    async verifyPayment({order,authority}) {
      // Only the server's verification response can confirm the stored amount.
      const amount = rials(order);
      const {data,errors} = await post('verify',{amount,authority});
      if (![100,101].includes(data?.code)) {
        return {verified:false,authority,terminalFailure:errors?.code===-51};
      }
      if (!/^[1-9][0-9]*$/.test(String(data.ref_id)) ||
          (typeof data.ref_id==='number' && !Number.isSafeInteger(data.ref_id)) ||
          (data.amount!=null && data.amount!==amount) ||
          (data.authority!=null && data.authority!==authority)) throw Error('Incomplete verification');
      return {verified:true,reference:String(data.ref_id),authority,amountToman:order.total,currency:'TOMAN'};
    }
  };
}
