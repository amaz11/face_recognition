import { useState } from "react";
import { toast } from "react-toastify";
import InputField from "./textfield/InputField";
import { useUpdateDataMutation } from "../service/endpoint";

const EMPTY = { oldPassword: "", newPassword: "", confirmPassword: "" };
const MIN_LENGTH = 8;

const ChangePassword = () => {
  const [updateData, { isLoading }] = useUpdateDataMutation();
  const [form, setForm] = useState(EMPTY);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form.oldPassword) return toast.error("Enter your current password");
    if (form.newPassword.length < MIN_LENGTH) {
      return toast.error(`New password needs at least ${MIN_LENGTH} characters`);
    }
    if (form.newPassword === form.oldPassword) {
      return toast.error("New password must be different from the current one");
    }
    if (form.newPassword !== form.confirmPassword) {
      return toast.error("The two new passwords do not match");
    }
    try {
      await updateData({ endpoint: "admin/update/password", data: form }).unwrap();
      setForm(EMPTY);
      toast.success("Password changed");
    } catch (error: any) {
      toast.error(
        error?.status === 404
          ? "Current password is wrong"
          : error?.data?.message || "Failed to change password"
      );
    }
  };

  return (
    <section className="max-w-md rounded-3xl border border-slate-100 bg-white p-6 shadow-lg shadow-slate-200/60">
      <h3 className="mb-1 text-lg font-semibold text-slate-900">Change Password</h3>
      <p className="mb-4 text-sm text-slate-500">
        Password of the admin account you are logged in with.
      </p>
      <form onSubmit={handleSubmit}>
        <InputField label="Current password" type="password" name="oldPassword" value={form.oldPassword} onChange={handleChange} star />
        <InputField label="New password" type="password" name="newPassword" value={form.newPassword} onChange={handleChange} star />
        <InputField label="Repeat new password" type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} star />
        <button disabled={isLoading} className="mt-4 px-8 py-1.5 font-semibold btn-primary">
          {isLoading ? "Saving..." : "Change password"}
        </button>
      </form>
    </section>
  );
};

export default ChangePassword;
