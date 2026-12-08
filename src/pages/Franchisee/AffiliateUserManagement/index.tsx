import { useState, useEffect } from "react";
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiToggleLeft,
  FiToggleRight,
  FiSearch,
  FiX,
  FiUsers,
} from "react-icons/fi";
import {
  DELETE,
  POST,
  PUT,
  commongetrequest,
} from "../../../AllServices/services";
import { useAlert } from "../../../ContextProvider/AlertContext";
import "../AffiliatePlan/affiliate-plan.css";
import { User, Users } from "lucide-react";

import AOS from "aos";
import "aos/dist/aos.css";

interface AffiliateUser {
  user_id: number;
  full_name: string;
  email: string;
  phone: string;
  role: string;
  is_active: number;
  created_at?: string;
}

interface UserForm {
  full_name: string;
  email: string;
  phone: string;
  role: string;
  password: string;
}

interface ConfirmDialog {
  open: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
}

const emptyForm: UserForm = {
  full_name: "",
  email: "",
  phone: "",
  role: "",
  password: "",
};

export default function AffiliateUserManagement() {
  const { showAlert } = useAlert();

  const [users, setUsers] = useState<AffiliateUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState("");

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingUser, setEditingUser] = useState<AffiliateUser | null>(null);
  const [form, setForm] = useState<UserForm>(emptyForm);

  const [confirm, setConfirm] = useState<ConfirmDialog>({
    open: false,
    title: "",
    message: "",
    onConfirm: () => {},
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await commongetrequest("admin/affiliate/sub-users");
      setUsers(res?.status === 200 ? res?.data?.data || [] : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openConfirm = (title: string, message: string, onConfirm: () => void) =>
    setConfirm({ open: true, title, message, onConfirm });
  const closeConfirm = () =>
    setConfirm({ open: false, title: "", message: "", onConfirm: () => {} });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await POST("/admin/affiliate/sub-users/add", form);
      if (res?.status === 200 || res?.status === 201) {
        showAlert(
          res?.data?.message || res?.data?.msg || "User added successfully",
        );
        setShowAddModal(false);
        setForm(emptyForm);
        fetchUsers();
      } else {
        showAlert(
          res?.response?.data?.message ||
            res?.response?.data?.msg ||
            "Failed to add user",
          "error",
        );
      }
    } catch (err: any) {
      console.error(err?.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setSubmitting(true);
    try {
      const payload: any = {
        full_name: form.full_name,
        email: form.email,
        phone: form.phone,
        role: form.role,
      };
      if (form.password) payload.password = form.password;
      const res = await PUT(
        `/admin/affiliate/sub-users/${editingUser.user_id}`,
        payload,
      );
      if (res?.status === 200) {
        showAlert(
          res?.data?.message || res?.data?.msg || "User updated successfully",
        );
        setShowEditModal(false);
        setEditingUser(null);
        setForm(emptyForm);
        fetchUsers();
      } else {
        showAlert(
          res?.response?.data?.message ||
            res?.response?.data?.msg ||
            "Failed to update user",
          "error",
        );
      }
    } catch (err: any) {
      console.error(err?.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (user: AffiliateUser) => {
    openConfirm(
      "Delete User",
      `Are you sure you want to delete "${user.full_name}"? This action cannot be undone.`,
      async () => {
        closeConfirm();
        try {
          const res = await DELETE(
            `/admin/affiliate/sub-users/${user.user_id}`,
          );
          if (res?.status === 200) {
            showAlert(res?.data?.message || "User deleted successfully");
            fetchUsers();
          } else {
            showAlert(
              res?.response?.data?.message || "Failed to delete user",
              "error",
            );
          }
        } catch (err: any) {
          console.error(err?.message);
        }
      },
    );
  };

  const handleToggleStatus = (user: AffiliateUser) => {
    const action = user.is_active === 1 ? "disable" : "enable";
    openConfirm(
      `${action.charAt(0).toUpperCase() + action.slice(1)} User`,
      `Are you sure you want to ${action} "${user.full_name}"?`,
      async () => {
        closeConfirm();
        try {
          const res = await PUT(
            `/admin/affiliate/sub-users/${user.user_id}/toggle`,
            {
              is_active: user.is_active === 1 ? 0 : 1,
            },
          );
          if (res?.status === 200) {
            showAlert(res?.data?.message || `User ${action}d successfully`);
            fetchUsers();
          } else {
            showAlert(
              res?.response?.data?.message || `Failed to ${action} user`,
              "error",
            );
          }
        } catch (err: any) {
          console.error(err?.message);
        }
      },
    );
  };

  const openEditModal = (user: AffiliateUser) => {
    setEditingUser(user);
    setForm({
      full_name: user.full_name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      password: "",
    });
    setShowEditModal(true);
  };

  const filteredUsers = users.filter(
    (u) =>
      u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase()) ||
      u.phone?.includes(search),
  );

  useEffect(() => {
    AOS.init({
      duration: 1000,
      once: true,
      offset: 100,
    });
  }, []);

  return (
    <>
      <div className="w-full mt-2 mb-4">
        <div
          className="mt-1 w-full bg-white rounded-[10px]  border border-white"
          data-aos="fade-up"
        >
          <div className=" w-full py-2  px-3 border-b border-white commonGradientBooking  rounded-t-[10px]">
            <div className="block lg:flex items-center justify-between w-full z-[4]  relative">
              <div>
                <div className="flex items-center gap-2 mb-2 lg:mb-0">
                  <i className=" w-[25px] h-[25px]  rounded-lg flex items-center justify-center bg-mustard">
                    <FiUsers className="w-[17px]  text-[#fff] " />
                  </i>
                  <h4 className="text-[16px] font-medium text-white ">
                    Affiliate User Management
                  </h4>
                </div>
              </div>

              <div className="flex items-center"></div>
            </div>
          </div>

          <div className="p-2  lg:p-6">
            <div
              className="flex items-center justify-between "
              data-aos="fade-up"
            >
              <p className="text-[16px] font-medium text-gray-600">
                Manage sub-users created under your affiliate account
              </p>

              <button
                onClick={() => {
                  setForm(emptyForm);
                  setShowAddModal(true);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white transition-all active:translate-y-px"
                style={{
                  background: "rgb(var(--m-500))",
                  boxShadow: "0 3px 0 rgb(var(--m-600))",
                }}
              >
                <FiPlus size={15} />
                Add User
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full mt-2 mb-4" data-aos="fade-up">
        <div className="mt-1 w-full bg-white rounded-[10px]  border border-white">
          <div className=" w-full py-2  px-3 border-b border-white commonGradientBooking CGBgray rounded-t-[10px]">
            <div className="block lg:flex items-center justify-between w-full z-[4]  relative">
              <div>
                <div className="flex items-center gap-2 mb-2 lg:mb-0">
                  <i className=" w-[25px] h-[25px]  rounded-lg flex items-center justify-center bg-[#636363]">
                    <Users className="w-[17px]  text-[#fff] " />
                  </i>
                  <h4 className="text-[16px] font-medium text-white ">
                    Users List
                  </h4>
                </div>
              </div>

              <div className="flex items-center">
                {!loading && (
                  <span className="text-[12px] font-semibold text-white ">
                    {filteredUsers.length} of {users.length} user
                    {users.length !== 1 ? "s" : ""}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Search bar */}
          <div className="w-full p-2  lg:p-3 bg-[#f4f4f4]" data-aos="fade-up">
            <div className="relative w-full sm:w-80">
              <FiSearch
                className="absolute left-3 top-1/2 -translate-y-1/2"
                size={15}
                style={{ color: "#888E96" }}
              />
              <input
                type="text"
                placeholder="Search by name, email or phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-4 py-2 border rounded-lg w-full text-sm focus:outline-none transition"
                style={{
                  borderColor: "#e2e8f0",
                  color: "#3E4248",
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = "rgb(var(--m-500))";
                  e.target.style.boxShadow = "0 0 0 3px rgb(var(--m-100))";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#e2e8f0";
                  e.target.style.boxShadow = "none";
                }}
              />
            </div>
          </div>

          <div className="p-2  lg:p-6">
            <div className="min-h-screen" data-aos="fade-up">
              <div className="w-full">
                {/* Table card */}
                <div className="w-full overflow-hidden">
                  {loading ? (
                    <div
                      className="flex justify-center items-center py-20 gap-3"
                      style={{ color: "#888E96" }}
                    >
                      <svg
                        className="animate-spin h-5 w-5"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        style={{ color: "rgb(var(--m-500))" }}
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8v8z"
                        />
                      </svg>
                      <span className="text-sm font-medium">
                        Loading users...
                      </span>
                    </div>
                  ) : filteredUsers.length === 0 ? (
                    <div className="text-center py-16">
                      <div
                        className="w-14 h-14 rounded-2xl grid place-items-center mx-auto mb-4"
                        style={{ background: "rgb(var(--m-100))" }}
                      >
                        <FiUsers
                          size={24}
                          style={{ color: "rgb(var(--m-600))" }}
                        />
                      </div>
                      <p
                        className="font-semibold mb-1"
                        style={{ color: "#3E4248" }}
                      >
                        {search ? "No users match your search" : "No users yet"}
                      </p>
                      <p className="text-sm mb-5" style={{ color: "#888E96" }}>
                        {search
                          ? "Try a different keyword."
                          : "Add your first sub-user to get started."}
                      </p>
                      {!search && (
                        <button
                          onClick={() => {
                            setForm(emptyForm);
                            setShowAddModal(true);
                          }}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white transition-all active:translate-y-px"
                          style={{
                            background: "rgb(var(--m-500))",
                            boxShadow: "0 3px 0 rgb(var(--m-600))",
                          }}
                        >
                          <FiPlus size={15} />
                          Add First User
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="overflow-x-auto" data-aos="fade-up">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-slate-100">
                            <th
                              className="text-left px-5 py-3 text-[11.5px] font-bold uppercase tracking-wider"
                              style={{ color: "#888E96" }}
                            >
                              #
                            </th>
                            <th
                              className="text-left px-5 py-3 text-[11.5px] font-bold uppercase tracking-wider"
                              style={{ color: "#888E96" }}
                            >
                              Name
                            </th>
                            <th
                              className="text-left px-5 py-3 text-[11.5px] font-bold uppercase tracking-wider"
                              style={{ color: "#888E96" }}
                            >
                              Email
                            </th>
                            <th
                              className="text-left px-5 py-3 text-[11.5px] font-bold uppercase tracking-wider"
                              style={{ color: "#888E96" }}
                            >
                              Phone
                            </th>
                            <th
                              className="text-left px-5 py-3 text-[11.5px] font-bold uppercase tracking-wider"
                              style={{ color: "#888E96" }}
                            >
                              Role
                            </th>
                            <th
                              className="text-left px-5 py-3 text-[11.5px] font-bold uppercase tracking-wider"
                              style={{ color: "#888E96" }}
                            >
                              Status
                            </th>
                            <th
                              className="text-center px-5 py-3 text-[11.5px] font-bold uppercase tracking-wider"
                              style={{ color: "#888E96" }}
                            >
                              Actions
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredUsers.map((user, idx) => (
                            <tr
                              key={user.user_id}
                              className="border-b border-slate-50 transition-colors"
                              onMouseEnter={(e) =>
                                (e.currentTarget.style.background =
                                  "rgb(var(--m-100))")
                              }
                              onMouseLeave={(e) =>
                                (e.currentTarget.style.background =
                                  "transparent")
                              }
                            >
                              <td
                                className="px-5 py-3.5 text-[12.5px]"
                                style={{ color: "#888E96" }}
                              >
                                {idx + 1}
                              </td>
                              <td
                                className="px-5 py-3.5 font-semibold text-[13.5px]"
                                style={{ color: "#3E4248" }}
                              >
                                {user.full_name}
                              </td>
                              <td
                                className="px-5 py-3.5 text-[13px]"
                                style={{ color: "#888E96" }}
                              >
                                {user.email}
                              </td>
                              <td
                                className="px-5 py-3.5 text-[13px]"
                                style={{ color: "#888E96" }}
                              >
                                {user.phone}
                              </td>
                              <td className="px-5 py-3.5">
                                {user.role ? (
                                  <span
                                    className="px-2.5 py-1 rounded-lg text-[11.5px] font-bold"
                                    style={{
                                      background: "rgb(var(--m-100))",
                                      color: "rgb(var(--m-600))",
                                    }}
                                  >
                                    {user.role}
                                  </span>
                                ) : (
                                  <span style={{ color: "#c0c6ce" }}>—</span>
                                )}
                              </td>
                              <td className="px-5 py-3.5">
                                {user.is_active === 1 ? (
                                  <span className="px-2.5 py-1 rounded-lg text-[11.5px] font-bold bg-emerald-50 text-emerald-700">
                                    Active
                                  </span>
                                ) : (
                                  <span className="px-2.5 py-1 rounded-lg text-[11.5px] font-bold bg-red-50 text-red-600">
                                    Disabled
                                  </span>
                                )}
                              </td>
                              <td className="px-5 py-3.5">
                                <div className="flex justify-center items-center gap-2">
                                  {/* Edit */}
                                  <button
                                    onClick={() => openEditModal(user)}
                                    title="Edit user"
                                    className="w-8 h-8 rounded-lg grid place-items-center transition-all hover:-translate-y-0.5"
                                    style={{
                                      background: "rgb(var(--m-100))",
                                      color: "rgb(var(--m-600))",
                                    }}
                                    onMouseEnter={(e) => {
                                      (
                                        e.currentTarget as HTMLButtonElement
                                      ).style.background = "rgb(var(--m-200))";
                                    }}
                                    onMouseLeave={(e) => {
                                      (
                                        e.currentTarget as HTMLButtonElement
                                      ).style.background = "rgb(var(--m-100))";
                                    }}
                                  >
                                    <FiEdit2 size={13} />
                                  </button>
                                  {/* Toggle status */}
                                  <button
                                    onClick={() => handleToggleStatus(user)}
                                    title={
                                      user.is_active === 1
                                        ? "Disable user"
                                        : "Enable user"
                                    }
                                    className={`w-8 h-8 rounded-lg grid place-items-center transition-all hover:-translate-y-0.5 ${
                                      user.is_active === 1
                                        ? "bg-amber-100 text-amber-600 hover:bg-amber-200"
                                        : "bg-emerald-100 text-emerald-600 hover:bg-emerald-200"
                                    }`}
                                  >
                                    {user.is_active === 1 ? (
                                      <FiToggleRight size={14} />
                                    ) : (
                                      <FiToggleLeft size={14} />
                                    )}
                                  </button>
                                  {/* Delete */}
                                  <button
                                    onClick={() => handleDelete(user)}
                                    title="Delete user"
                                    className="w-8 h-8 rounded-lg grid place-items-center bg-red-50 text-red-500 hover:bg-red-100 transition-all hover:-translate-y-0.5"
                                  >
                                    <FiTrash2 size={13} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>


              {/* Add Modal */}
              {showAddModal && (
                <UserFormModal
                  title="Add User"
                  form={form}
                  setForm={setForm}
                  onSubmit={handleAdd}
                  onClose={() => {
                    setShowAddModal(false);
                    setForm(emptyForm);
                  }}
                  submitting={submitting}
                  showPassword
                />
              )}

              {/* Edit Modal */}
              {showEditModal && editingUser && (
                <UserFormModal
                  title={`Edit — ${editingUser.full_name}`}
                  form={form}
                  setForm={setForm}
                  onSubmit={handleEdit}
                  onClose={() => {
                    setShowEditModal(false);
                    setEditingUser(null);
                    setForm(emptyForm);
                  }}
                  submitting={submitting}
                  showPassword
                  passwordOptional
                />
              )}

              {/* Confirmation Dialog */}
              {confirm.open && (
                <ConfirmModal
                  title={confirm.title}
                  message={confirm.message}
                  onConfirm={confirm.onConfirm}
                  onCancel={closeConfirm}
                />
              )}




    </>
  );
}

/* ── Form Modal ── */
interface UserFormModalProps {
  title: string;
  form: UserForm;
  setForm: (f: UserForm) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
  submitting: boolean;
  showPassword?: boolean;
  passwordOptional?: boolean;
}

function UserFormModal({
  title,
  form,
  setForm,
  onSubmit,
  onClose,
  submitting,
  showPassword,
  passwordOptional,
}: UserFormModalProps) {
  const set =
    (field: keyof UserForm) => (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm({ ...form, [field]: e.target.value });

  const inputClass =
    "border w-full px-3 py-2.5 rounded-lg text-sm focus:outline-none transition";
  const inputStyle = { borderColor: "#e2e8f0", color: "#3E4248" };

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-100 overflow-hidden">
        {/* Modal header */}
        <div
          className="flex justify-between items-center px-6 py-4 border-b border-slate-100"
          style={{ background: "rgb(var(--m-100))" }}
        >
          <h2
            className="text-[15px] font-bold"
            style={{ color: "rgb(var(--m-600))" }}
          >
            {title}
          </h2>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg grid place-items-center transition hover:opacity-70"
            style={{ color: "rgb(var(--m-600))" }}
          >
            <FiX size={16} />
          </button>
        </div>

        <form onSubmit={onSubmit} className="px-6 py-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                className="block text-[12.5px] font-semibold mb-1.5"
                style={{ color: "#3E4248" }}
              >
                Full Name <span style={{ color: "rgb(var(--m-600))" }}>*</span>
              </label>
              <input
                type="text"
                required
                value={form.full_name}
                onChange={set("full_name")}
                placeholder="Enter full name"
                className={inputClass}
                style={inputStyle}
                onFocus={(e) => {
                  e.target.style.borderColor = "rgb(var(--m-500))";
                  e.target.style.boxShadow = "0 0 0 3px rgb(var(--m-100))";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#e2e8f0";
                  e.target.style.boxShadow = "none";
                }}
              />
            </div>
            <div>
              <label
                className="block text-[12.5px] font-semibold mb-1.5"
                style={{ color: "#3E4248" }}
              >
                Phone <span style={{ color: "rgb(var(--m-600))" }}>*</span>
              </label>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={set("phone")}
                placeholder="10-digit phone number"
                pattern="[0-9]{10}"
                maxLength={10}
                className={inputClass}
                style={inputStyle}
                onFocus={(e) => {
                  e.target.style.borderColor = "rgb(var(--m-500))";
                  e.target.style.boxShadow = "0 0 0 3px rgb(var(--m-100))";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#e2e8f0";
                  e.target.style.boxShadow = "none";
                }}
              />
            </div>
          </div>

          <div>
            <label
              className="block text-[12.5px] font-semibold mb-1.5"
              style={{ color: "#3E4248" }}
            >
              Email <span style={{ color: "rgb(var(--m-600))" }}>*</span>
            </label>
            <input
              type="email"
              required
              value={form.email}
              onChange={set("email")}
              placeholder="Enter email address"
              className={inputClass}
              style={inputStyle}
              onFocus={(e) => {
                e.target.style.borderColor = "rgb(var(--m-500))";
                e.target.style.boxShadow = "0 0 0 3px rgb(var(--m-100))";
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "#e2e8f0";
                e.target.style.boxShadow = "none";
              }}
            />
          </div>

          <div>
            <label
              className="block text-[12.5px] font-semibold mb-1.5"
              style={{ color: "#3E4248" }}
            >
              Role
            </label>
            <input
              type="text"
              value={form.role}
              onChange={set("role")}
              placeholder="e.g. Manager, Agent"
              className={inputClass}
              style={inputStyle}
              onFocus={(e) => {
                e.target.style.borderColor = "rgb(var(--m-500))";
                e.target.style.boxShadow = "0 0 0 3px rgb(var(--m-100))";
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "#e2e8f0";
                e.target.style.boxShadow = "none";
              }}
            />
          </div>

          {showPassword && (
            <div>
              <label
                className="block text-[12.5px] font-semibold mb-1.5"
                style={{ color: "#3E4248" }}
              >
                Password{" "}
                {passwordOptional ? (
                  <span className="font-normal" style={{ color: "#888E96" }}>
                    (leave blank to keep unchanged)
                  </span>
                ) : (
                  <span style={{ color: "rgb(var(--m-600))" }}>*</span>
                )}
              </label>
              <input
                type="password"
                required={!passwordOptional}
                value={form.password}
                onChange={set("password")}
                placeholder={
                  passwordOptional
                    ? "New password (optional)"
                    : "Set a password"
                }
                minLength={6}
                className={inputClass}
                style={inputStyle}
                onFocus={(e) => {
                  e.target.style.borderColor = "rgb(var(--m-500))";
                  e.target.style.boxShadow = "0 0 0 3px rgb(var(--m-100))";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#e2e8f0";
                  e.target.style.boxShadow = "none";
                }}
              />
            </div>
          )}

          <div className="flex justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold transition"
              style={{ background: "#f1f5f9", color: "#3E4248" }}
              onMouseEnter={(e) =>
                ((e.currentTarget as HTMLButtonElement).style.background =
                  "#e2e8f0")
              }
              onMouseLeave={(e) =>
                ((e.currentTarget as HTMLButtonElement).style.background =
                  "#f1f5f9")
              }
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl text-sm font-bold text-white transition-all active:translate-y-px disabled:opacity-60"
              style={{
                background: "rgb(var(--m-500))",
                boxShadow: "0 3px 0 rgb(var(--m-600))",
              }}
            >
              {submitting ? "Saving..." : "Save User"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ── Confirm Modal ── */
interface ConfirmModalProps {
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

function ConfirmModal({
  title,
  message,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl border border-slate-100 overflow-hidden">
        {/* Header */}
        <div className="px-6 pt-5 pb-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl grid place-items-center shrink-0 bg-red-50">
              <FiTrash2 size={18} className="text-red-500" />
            </div>
            <div>
              <h3
                className="font-bold text-[15px] mb-1"
                style={{ color: "#3E4248" }}
              >
                {title}
              </h3>
              <p
                className="text-sm leading-relaxed"
                style={{ color: "#888E96" }}
              >
                {message}
              </p>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 px-6 pb-5 pt-3 border-t border-slate-50">
          <button
            onClick={onCancel}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold transition"
            style={{ background: "#f1f5f9", color: "#3E4248" }}
            onMouseEnter={(e) =>
              ((e.currentTarget as HTMLButtonElement).style.background =
                "#e2e8f0")
            }
            onMouseLeave={(e) =>
              ((e.currentTarget as HTMLButtonElement).style.background =
                "#f1f5f9")
            }
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-red-500 hover:bg-red-600 transition-all active:translate-y-px"
            style={{ boxShadow: "0 3px 0 #b91c1c" }}
          >
            Yes, Confirm
          </button>
        </div>
      </div>
    </div>
  );
}
