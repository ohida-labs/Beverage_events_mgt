//Send password to users!
export async function SendPassWordResetCode(arg: {
  email: string;
  code: string;
}) {
  try {
    const brevo_request = await fetch(`${process.env.BREVO_URL}/smtp/email`, {
      method: "POST",
      headers: {
        accept: "application/json",
        "api-key": `${process.env.BREVO_API_KEY}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        sender: {
          email: `${process.env.BREVO_ORG_MAIL_DOMAIN}`,
          name: `${process.env.BREVO_ORG_NAME}`,
        },
        subject: "Password Reset Code",
        htmlContent:
          `<!DOCTYPE html>
          <html><body>
          <h1>Here is your Reset Code</h1>
          <p>${arg.code}</p>
          </body></html>`,
        to: [
          {
            email: `${arg.email}`,
          },
        ],
      }),
    });

    if(!brevo_request.ok){
        throw new Error('Could not send reset code!')
    }

    const res = await brevo_request.json();
    
    if(res?.messageId) {
      return {
        message: 'Code has been sent to your mail.'
      }
    }

  } catch (e) {
  if (e instanceof Error) {
    throw e;
  }

  throw new Error("Could not send reset code");
}
}
