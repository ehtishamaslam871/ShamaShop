import { Client, Environment, LogLevel, OrdersController } from "@paypal/paypal-server-sdk";

const clientId = process.env.PAYPAL_CLIENT_ID;
const clientSecret = process.env.PAYPAL_CLIENT_SECRET;

const paypalClient =
  clientId &&
  clientSecret &&
  new Client({
    clientCredentialsAuthCredentials: {
      oAuthClientId: clientId,
      oAuthClientSecret: clientSecret,
    },
    logging: {
      logLevel: LogLevel.Info,
      logRequest: { logBody: false },
      logResponse: { logHeaders: false },
    },
    timeout: 0,
    environment:
      process.env.PAYPAL_ENV === "live" ? Environment.Production : Environment.Sandbox,
  });

export const paypalOrders = paypalClient ? new OrdersController(paypalClient) : null;
