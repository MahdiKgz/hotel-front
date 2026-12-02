import { getErrorMessage } from "@/shared/lib/api-error";
import { useGetAmenitiesQuery } from "@/entities/Domain/services/domain.service";
import { useCreateHotelAmenitiesMutation } from "@/entities/Hotel/services/hotel.service";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";

export default function useAddAmenities(hotelId: number) {
  const methods = useForm<{ amenities: number[] }>({
    mode: "onChange",
  });

  const {
    handleSubmit,
    formState: { isValid },
  } = methods;

  const { data: allAmenities } = useGetAmenitiesQuery(undefined, {
    refetchOnMountOrArgChange: true,
    skip: !hotelId,
  });

  const amenitiesOptions = allAmenities?.data?.amenities.map((amenity: { id: number; title: string }) => ({
    value: amenity.id,
    label: amenity.title,
  }));

  const [createHotelAmenities] = useCreateHotelAmenitiesMutation();
  const onSubmit = async (data: { amenities: number[] }) => {
    try {
      const response = await createHotelAmenities({
        hotelId,
        amenities: data.amenities,
      }).unwrap();
      toast.success(response?.data?.message);
      return;
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return {
    methods,
    handleSubmit,
    isValid,
    onSubmit,
    amenitiesOptions,
  };
}
