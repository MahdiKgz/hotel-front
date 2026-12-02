// RHFSwitch.jsx
import type { SwitchProps } from "antd";
import type { FieldValues, RegisterOptions } from "react-hook-form";
import type { ReactNode } from "react";
import { Switch } from "antd";
import { Controller, useFormContext } from "react-hook-form";

const RHFSwitch = ({ name, label, rules, valuePropName = "checked", ...rest }: Omit<SwitchProps, "name"> & { name: string; label?: ReactNode; valuePropName?: string; rules?: RegisterOptions<FieldValues, string> }) => {
  const { control } = useFormContext();
  return (
    <Controller
      name={name}
      control={control}
      rules={rules}
      render={({ field }) => (
        <div className="flex flex-col items-start gap-2">
          {label && <span className="text-xs">{label}</span>}
          <Switch
            {...field}
            checked={field.value}
            onChange={(checked) => field.onChange(checked)}
            defaultChecked={false}
            {...rest}
          />
        </div>
      )}
    />
  );
};

export default RHFSwitch;
