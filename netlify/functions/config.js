exports.handler = async () => {
  const stripeKey = process.env.STRIPE_SECRET_KEY || "";
  const mailjetPublic = process.env.MJ_APIKEY_PUBLIC || "";
  const mailjetPrivate = process.env.MJ_APIKEY_PRIVATE || "";

  const stripeLive =
    stripeKey.length > 10 &&
    stripeKey !== "MY_STRIPE_SECRET_KEY" &&
    !stripeKey.includes("placeholder");

  const mailjetLive =
    mailjetPublic.length > 5 &&
    mailjetPrivate.length > 5 &&
    mailjetPublic !== "MJ_APIKEY_PUBLIC";

  return {
    statusCode: 200,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      stripeLive,
      mailjetLive,
      senderEmail: process.env.MAILJET_SENDER_EMAIL || "noreply@coreshiftdiet.com",
    }),
  };
};
