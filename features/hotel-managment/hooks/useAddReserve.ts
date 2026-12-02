import { createRequestId } from "@/shared/lib/request-id";
import { getErrorMessage } from "@/shared/lib/api-error";
import { useCreateReserveMutation } from "@/entities/Hotel/services/hotel.service";
import { useRef } from "react";
import { useForm, FieldValues } from "react-hook-form";
import { toast } from "react-toastify";

export default function useAddReserve(hotelId: number) {
  const request = useRef<{ payload: string; id: string } | null>(null);
  const methods = useForm({
    mode: "onChange",
  });

  const {
    handleSubmit,
    formState: { isValid },
  } = methods;

  const [createReserve, { isLoading: isSubmittingForm }] =
    useCreateReserveMutation();

  const onSubmit = async (data: FieldValues) => {
    try {
      const payload = JSON.stringify({ ...data, hotelId });
      if (request.current?.payload !== payload) request.current = { payload, id: createRequestId() };
      await createReserve({ ...data, hotelId, requestId: request.current.id }).unwrap();
      toast.success("رزرو با موفقیت ایجاد شد.");
    } catch (err) {
      toast.error(getErrorMessage(err) || "مشکلی در ایجاد رزرو وجود دارد.");
    }
  };

  return {
    methods,
    handleSubmit,
    isValid,
    onSubmit,
    isSubmittingForm,
  };
}
