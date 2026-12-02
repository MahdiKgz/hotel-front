"use client";
import { getErrorMessage } from "@/shared/lib/api-error";
import React, { useState } from "react";
import { Button, Popconfirm } from "antd";
import { FaBan } from "react-icons/fa";
import { FaBars } from "react-icons/fa6";
import UserInformationModal from "./UserInformationModal";
import { useBanUserMutation } from "@/entities/User/services/auth.service";
import { toast } from "react-toastify";

function UserRowActions({ id }: { id: number }) {
  const [open, setOpen] = useState<boolean>(false);

  const [banUser] = useBanUserMutation();

  const handleBanUser = async () => {
    try {
      await banUser(id).unwrap();
      toast.success("کاربر با موفقیت مسدود شد.");
    } catch (err) {
      if (getErrorMessage(err) === "User NOT found !!") {
        toast.error("کاربر پیدا نشد.");
      }
      if (getErrorMessage(err) === "User is already banned !!") {
        toast.error("کاربر در حال حاضر مسدود شده است.");
      }
      toast.error("در مسدود کردن کاربر مشکلی وجود دارد.");
    }
  };

  if (!id) return;
  return (
    <div className="flex items-center flex-wrap gap-2">
      <Popconfirm
        title="آیا مطمئن هستید؟"
        description="با این عمل کاربر از دسترسی به خدمات محروم خواهد شد؟"
        okText="تایید"
        cancelText="انصراف"
        okType="danger"
        onConfirm={handleBanUser}
      >
        <Button danger type="text" title="بن کردن کاربر">
          <FaBan size={14} />
        </Button>
      </Popconfirm>
      <Button onClick={() => setOpen(() => true)} type="text" color="geekblue">
        <FaBars size={14} />
      </Button>
      <UserInformationModal id={id} open={open} setOpen={setOpen} />
    </div>
  );
}

export default UserRowActions;
