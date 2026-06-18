import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
// Removed public import because Vite resolves public assets using absolute paths.
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Eye, EyeOff } from "lucide-react";

export function LoginForm({ className, ...props }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [changePass, setChangedPass] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const togglePassword = () => {
    setShowPassword((prev) => !prev);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!formData.email && !formData.password) {
      setError("Email and Password are both missing.");
      return;
    }
    if (!formData.email) {
      setError("Email is missing.");
      return;
    }
    if (!formData.password) {
      setError("Password is missing.");
      return;
    }

    setLoading(true);
    try {
      await axios
        .post(
          `${import.meta.env.VITE_FRONTENDHOST}/user_api/login_user`,
          formData,
          {
            headers: {
              get_lguser_api: import.meta.env.VITE_GET_LGUSER_API,
            },
          },
        )
        .then((res) => {
          console.log(res.data);
          sessionStorage.setItem("token", res?.data?.token);
          if (res?.data?.user?.hasChangedPwd === "no") {
            setChangedPass(true);
          } else {
            // navigate("/");
            window.location.href = "/";
          }

          // navigate("/dashboard");
        })
        .catch((err) => {
          const message =
            err?.response?.data?.Message_en ||
            err?.response?.data?.message ||
            "Login failed. Please try again.";
          setError(message);
        });
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError(null);

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!newPassword || !confirmPassword) {
      setError("Please fill in all fields");
      return;
    }
    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters long");
      return;
    }

    setLoading(true);
    try {
      const token = sessionStorage.getItem("token");

      const formData = new FormData();
      formData.append("password", newPassword);

      await axios.patch(
        `${import.meta.env.VITE_FRONTENDHOST}/user_api/change_self_pwd`,
        formData,
        {
          headers: {
            get_chpwdusr_api: import.meta.env.VITE_GET_CHPWDUSR_API,
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setChangedPass(false);
      navigate("/dashboard");
    } catch (err) {
      const message =
        err?.response?.data?.Message_en ||
        err?.response?.data?.message ||
        "Failed to change password. Please try again.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={cn("flex flex-col gap-6 md:w-300 p-8", className)}
      {...props}
    >
      <Card className="overflow-hidden p-2">
        <CardContent className="grid p-0 md:grid-cols-2">
          {!changePass && (
            <form className="p-6 md:p-8" onSubmit={handleSubmit}>
              <FieldGroup>
                <div className="flex flex-col items-center gap-2 text-center">
                  <h1 className="text-2xl font-bold">Welcome back</h1>
                  <p className="text-balance text-muted-foreground">
                    Login to your Construction Management Account
                  </p>
                </div>

                {error && (
                  <p className="text-sm text-red-500 text-center bg-red-50 border border-red-200 rounded-md p-2">
                    {error}
                  </p>
                )}

                <Field>
                  <FieldLabel htmlFor="email">Email</FieldLabel>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="m@example.com"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </Field>

                <Field>
                  <FieldLabel htmlFor="password">Password</FieldLabel>
                  <div className="relative">
                    <Input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      value={formData.password}
                      onChange={handleChange}
                    />
                    <button
                      type="button"
                      onClick={togglePassword}
                      className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </Field>

                <Field>
                  <Button type="submit" disabled={loading} className="w-full">
                    {loading ? "Logging in..." : "Login"}
                  </Button>
                </Field>

                <a
                  href="#"
                  className="ml-auto text-sm underline-offset-2 hover:underline"
                >
                  Forgot your password?
                </a>

                <FieldDescription className="text-center">
                  Don&apos;t have an account? <a href="#">Sign up</a>
                </FieldDescription>
              </FieldGroup>
            </form>
          )}

          {changePass && (
            <div className="p-6 md:p-8  h-75 ">
              <h2>Change Password</h2>
              <form onSubmit={handleChangePassword}>
                <div className="relative">
                  <Field>
                    <FieldLabel htmlFor="newPassword">New Password</FieldLabel>
                    <Input
                      id="newPassword"
                      name="newPassword"
                      type={showPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                    />
                  </Field>

                  <button
                    type="button"
                    onClick={togglePassword}
                    className="absolute top-3/4 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                <div className="relative">
                  <Field>
                    <FieldLabel htmlFor="confirmPassword">
                      Confirm Password
                    </FieldLabel>
                    <Input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                  </Field>
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="absolute top-3/4 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-4"
                >
                  {loading ? "Changing Password..." : "Change Password"}
                </Button>
              </form>
            </div>
          )}

          <div className="relative hidden bg-muted md:block">
            <img
              src="/Images/log.png"
              alt="Image"
              className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale rounded-md blur-xs"
            />
            <p className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-xl font-bold tracking-wide text-white/70 text-center w-full px-4">
              Welcome to Construction Monitoring System
            </p>
          </div>
        </CardContent>
      </Card>

      <FieldDescription className="px-6 text-center">
        By clicking continue, you agree to our <a href="#">Terms of Service</a>{" "}
        and <a href="#">Privacy Policy</a>.
      </FieldDescription>
    </div>
  );
}
