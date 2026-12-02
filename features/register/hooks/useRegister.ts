import { getErrorMessage } from "@/shared/lib/api-error";
import { useForm } from "react-hook-form";
import { RegisterFormValues } from "../types/auth.types";
import { toast } from "react-toastify";
import { useRegisterMutation } from "@/entities/User/services/auth.service";
import { getPostAuthRedirect } from "@/shared/configs/authRedirect";

export default function useRegister() {
  const methods = useForm<RegisterFormValues>({
    mode: "onBlur",
  });
  const {
    handleSubmit,
    formState: { isValid },
    reset,
  } = methods;

  const [register, { isLoading: isRequestSubmitting }] = useRegisterMutation();
  const onSubmit = async (data: RegisterFormValues) => {
    try {
      const result = await register(data).unwrap();

      if (result.message === "User created successfully !!") {
        toast.success("ثبت نام انجام شد . خوش آمدید.");

        sessionStorage.setItem("authToken", result.data.token);
        reset();
        window.location.href = getPostAuthRedirect();
        return;
      }
    } catch (err) {
      if (getErrorMessage(err) === "User already exists !!") {
        toast.error("کاربری با این شماره تلفن وجود دارد.");
      }
    }
  };

  let shouldDisableForm;

  if (isValid === false) {
    shouldDisableForm = true;
  }

  if (isRequestSubmitting) {
    shouldDisableForm = true;
  }

  return {
    methods,
    shouldDisableForm,
    handleSubmit,
    onSubmit,
    isRequestSubmitting,
  };
}
