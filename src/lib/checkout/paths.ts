export const ADDRESS_PATH = "/checkout/address";
export const PAYMENT_PATH = "/checkout/payment";
/** Which address was chosen. Only its id: nothing personal goes into the URL. */
export const ADDRESS_PARAM = "address";

export const paymentPath = (addressId: string) =>
  `${PAYMENT_PATH}?${new URLSearchParams({ [ADDRESS_PARAM]: addressId })}`;
export const orderSuccessPath = (orderId: string) =>
  `/checkout/success/${orderId}`;
export const orderFailedPath = (orderId: string) =>
  `/checkout/failed/${orderId}`;
export const testPaymentPath = (paymentId: string) =>
  `/checkout/test-payment/${paymentId}`;
/** Outside /checkout: the answer of a gateway must arrive even when the login has ended. */
export const paymentCallbackPath = (paymentId: string) =>
  `/api/payments/${paymentId}/callback`;
