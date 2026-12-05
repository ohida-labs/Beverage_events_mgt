/* Complete this: after you allow user verify their mail */
import { data, Link, redirect, useFetcher } from 'react-router'
import type { Route } from './+types/forgot_password';

//Handle Two Different Data
export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const email = String(formData.get("email"));
  const errors = {} as {
    email: string;
  };
  //Validate Form;
  if (email && !email.includes("@")) {
    errors.email = "Invalid email address";
  }
  //Throw validation error Response
  if (Object.keys(errors).length > 0) {
    return data({ errors }, { status: 400 });
  }

  //Probably add rate limiting here;
  const response = await fetch(
    `${import.meta.env.VITE_BACKEND_URL}/auth/forgot_password`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email }),
    },
  );

  const res = await response.json();

  //Throw database error
  if (!res.status) {
    const { message, statusCode } = res.error;
    return data({ error: message }, { status: statusCode });
  }

  return redirect("/confirm_otp");

}

export default function ForgotPasswordPage() {
 const fetcher = useFetcher();
 const response = fetcher.data;
  //Input validation
  const errors = fetcher.data?.errors;
  //pending
  const pending = fetcher.state !== "idle";

 return <fetcher.Form className="card my-16 mx-auto md:max-w-114 space-y-6" method="post">
      <header>
        <h2 className="font-semibold text-xl">Forgot Your Password</h2>
        <p className="text-gray-400 text-xs">Ohh - That's annoying but we got you.</p>
        <p className="mt-3.5 text-xs text-danger">{response?.error}</p>
      </header>
      <div className="space-y-2">
        <label className="font-medium block">Email</label>
        <input
          type="email"
          name="email"
          required
          placeholder="janedoe@gunieness.com"
        />
        <p className="text-danger">
          {errors?.email ? <em>{errors.email}</em> : null}
        </p>
      </div>

      <button
        type="submit"
        className="hover:opacity-90 w-full cursor-pointer submit_button"
      >
        {pending ? "Requesting..." : "Request Code"}
      </button>
      <div className="text-xs text-muted w-full">
        <p className="text-center">
          Remember your password? {" "}
          <Link className="text-info underline" to="/login">
            Login Here
          </Link>{" "}
        </p>
      </div>
    </fetcher.Form>
}
