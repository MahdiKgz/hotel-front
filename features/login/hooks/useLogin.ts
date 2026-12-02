import { getErrorMessage } from "@/shared/lib/api-error";
import {
  useLoginMutation,
  useVerifyOTPMutation,
} from "@/entities/User/services/auth.service";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { getPostAuthRedirect } from "@/shared/configs/authRedirect";

export default function useLogin() {
  const [mode, setMode] = useState<"password" | "otp">("password");

  const methods = useForm({
    mode: "onBlur",
  });
  const { reset } = methods;

  useEffect(() => {
    reset(
      mode === "password"
        ? { phone: "", password: "" }
        : { phone: "", otp: "" },
      { keepValues: true },
    );
  }, [mode, reset]);

  const {
    handleSubmit,
    formState: { isValid },
  } = methods;

  const [verifyOTP, { isLoading: isVerifyingOTP }] = useVerifyOTPMutation();
  const [login, { isLoading: isSubmittingRequest }] = useLoginMutation();

  let shouldDisableForm;

  if (isValid === false) {
    shouldDisableForm = true;
  }

  const onSubmit = async (data: unknown) => {
    if (mode === "otp") {
      try {
        const { data: verifyOtpResponse } = await verifyOTP(data).unwrap();
        toast.success("ورود موفقیت آمیز بود. خوش آمدید");
        sessionStorage.setItem("authToken", verifyOtpResponse.token);
        window.location.href = getPostAuthRedirect();
      } catch (err) {
        if (getErrorMessage(err) === "Wrong or expired OTP") {
          toast.error("رمز یکبار مصرف منقضی شده یا اشتباه است");
        }
        if (
          getErrorMessage(err) === "No such user is available , Register first !!"
        ) {
          toast.error("کاربری پیدا نشد. ابتدا در سایت ثبت نام کنید");
        }
      }
    }
    if (mode === "password") {
      try {
        const { data: loginResponse } = await login(data).unwrap();
        toast.success("ورود موفقیت آمیز بود. خوش آمدید");
        sessionStorage.setItem("authToken", loginResponse.token);
        window.location.href = getPostAuthRedirect();
      } catch (err) {
        if (getErrorMessage(err) === "User not found !!") {
          toast.error("کاربری با این شماره تلفن پیدا نشد");
        }
        if (getErrorMessage(err) === "Username or password is incorrect !!") {
          toast.error("نام کاربری یا رمز عبور اشتباه است.");
        }
        if (getErrorMessage(err) === "You are banned.") {
          toast.error("شما مسدود شده اید.");
        }
      }
    }
  };

  return {
    mode,
    setMode,
    methods,
    handleSubmit,
    onSubmit,
    shouldDisableForm,
    isVerifyingOTP,
    isSubmittingRequest,
  };
}
