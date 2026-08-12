// import React, { useEffect, useMemo, useState } from "react";
// import { useLocation, useNavigate } from "react-router-dom";
// import {
//   Cloud,
//   Mail,
//   MessageSquareText,
//   Plus,
//   Search,
//   X,
//   Trash2,
//   Pencil,
//   Star,
//   RotateCcw,
//   Filter,
//   CalendarDays,
//   Eye,
//   PhoneCall,
// } from "lucide-react";
// const STORAGE_KEY = "socadmin_messaging_gateways";

// const API_BASE_URL =
//   import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";

// const getAuthHeaders = () => {
//   const token =
//     localStorage.getItem("token") ||
//     localStorage.getItem("adminToken") ||
//     localStorage.getItem("authToken");

//   return {
//     "Content-Type": "application/json",
//     ...(token ? { Authorization: `Bearer ${token}` } : {}),
//   };
// };

// const mapEmailGatewayFromApi = (item = {}) => ({
//   ...item,
//   id: item._id || item.id,
//   channel: "email",
//   status: item.isActive ? "Active" : "Inactive",
//   gatewayType: item.gatewayType || "SMTP",
//   gatewayName:
//     item.gatewayName || item.username || item.host || "Email Gateway",
//   gatewayEmailAddress: item.fromEmail || item.username || "",
//   password: "",
// });

// const getApiMessage = async (response) => {
//   try {
//     const data = await response.json();
//     return data?.message || "Something went wrong";
//   } catch {
//     return "Something went wrong";
//   }
// };
// const tabs = [
//   {
//     key: "email",
//     label: "Email Gateways",
//     title: "Email Gateways",
//     path: "/dashboard/gateway/email",
//     icon: Mail,
//   },
//   {
//     key: "sms",
//     label: "SMS API Gateway",
//     title: "SMS Gateways",
//     path: "/dashboard/gateway/sms/api",
//     icon: MessageSquareText,
//   },
//   {
//     key: "whatsapp",
//     label: "WhatsApp Cloud APIs",
//     title: "WhatsApp Cloud APIs",
//     path: "/dashboard/gateway/whatsapp/cloud/api",
//     icon: Cloud,
//   },
//   {
//     key: "agentcall",
//     label: "Agent Call",
//     title: "Agent Call Gateways",
//     path: "/dashboard/gateway/agentcall",
//     icon: PhoneCall,
//   },
// ];

// const commonFields = {
//   gatewayName: "",
//   perMessageMinDelay: "",
//   perMessageMaxDelay: "",
//   delayAfterCount: "",
//   delayAfterDuration: "",
//   resetAfterCount: "",
// };

// const defaultForms = {
//   email: {
//     gatewayName: "",
//     gatewayEmailAddress: "",
//     gatewayType: "",
//     host: "",
//     driver: "",
//     port: "",
//     encryption: "",
//     username: "",
//     password: "",
//     fromEmail: "",
//     fromName: "",
//     isActive: true,
//     isDefault: false,
//   },

//   sms: {
//     ...commonFields,
//     apiMode: "builtin",
//     gatewayType: "",

//     accountSid: "",
//     authToken: "",
//     fromNumber: "",
//     senderId: "",

//     bulkContactLimit: "",
//     apiUrl: "",
//     authKey: "",
//     flowId: "",

//     infobipBaseUrl: "",
//     infobipApiKey: "",

//     customApiUrl: "",
//     customApiMethod: "",
//     customApiKey: "",
//   },

//   whatsapp: {
//     businessPortfolioName: "",
//     perMessageMinDelay: "",
//     perMessageMaxDelay: "",
//     delayAfterCount: "",
//     delayAfterDuration: "",
//     resetAfterCount: "",
//     userAccessToken: "",
//     phoneNumberId: "",
//     whatsappBusinessAccountId: "",
//   },

//   agentcall: {
//     callProvider: "",

//     label: "",
//     countryCode: "+1 Canada",
//     phoneNumber: "",

//     twilioAccountSid: "",
//     twilioAuthToken: "",

//     inboundMediaEncryption: "Allowed",
//     inboundUsername: "",
//     inboundPassword: "",

//     outboundAddress: "",
//     outboundTransport: "TCP",
//     outboundMediaEncryption: "Allowed",
//     outboundUsername: "",
//     outboundPassword: "",
//   },
// };

// const inputClass =
//   "w-full rounded-2xl border border-[#E7E2D8] bg-[#FBF8F2] px-4 py-3 text-sm font-medium text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#C89B3C] focus:bg-white focus:ring-4 focus:ring-[#C89B3C]/10";
// const Field = ({ label, required, children, className = "" }) => (
//   <div className={className}>
//     <label className="mb-2 block text-sm font-semibold text-slate-800">
//       {label} {required && <span className="text-red-500">*</span>}
//     </label>
//     {children}
//   </div>
// );

// const Input = (props) => (
//   <input {...props} className={`${inputClass} ${props.className || ""}`} />
// );

// const Select = (props) => (
//   <select {...props} className={`${inputClass} ${props.className || ""}`}>
//     {props.children}
//   </select>
// );

// const Modal = ({
//   title,
//   onClose,
//   children,
//   onSave,
//   onTest,
//   error,
//   loading,
//   testLoading,
//   showTestButton,
// }) => (
//   <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
//     <div className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-xl bg-white shadow-2xl">
//       <div className="sticky top-0 z-10 flex items-center justify-between bg-white px-8 py-6">
//         <div />
//         <h2 className="text-2xl font-bold text-slate-900">{title}</h2>

//         <button
//           type="button"
//           onClick={onClose}
//           className="rounded-full p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
//         >
//           <X size={24} />
//         </button>
//       </div>

//       <div className="px-8 pb-8">
//         {error && (
//           <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
//             {error}
//           </div>
//         )}

//         {children}
//       </div>

//       <div className="sticky bottom-0 flex justify-end gap-3 border-t bg-white px-8 py-5">
//         <button
//           type="button"
//           onClick={onClose}
//           className="rounded-lg border border-red-200 px-6 py-3 font-semibold text-red-600 hover:bg-red-50"
//         >
//           Close
//         </button>

//         {showTestButton && (
//           <button
//             type="button"
//             onClick={onTest}
//             disabled={testLoading}
//             className="rounded-lg bg-emerald-600 px-7 py-3 font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
//           >
//             {testLoading ? "Testing..." : "Test Gateway"}
//           </button>
//         )}

//         <button
//           type="button"
//           onClick={onSave}
//           disabled={loading}
//           className="rounded-lg bg-blue-600 px-7 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
//         >
//           {loading ? "Saving..." : "Save"}
//         </button>
//       </div>
//     </div>
//   </div>
// );

// const createId = () => {
//   if (window.crypto?.randomUUID) {
//     return window.crypto.randomUUID();
//   }

//   return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
// };

// const getActiveTabFromPath = (pathname) => {
//   if (pathname.includes("/gateway/sms/api")) return "sms";
//   if (pathname.includes("/gateway/whatsapp/cloud/api")) return "whatsapp";
//   if (pathname.includes("/gateway/agentcall")) return "agentcall";
//   return "email";
// };

// const getStoredGateways = () => {
//   try {
//     const saved = localStorage.getItem(STORAGE_KEY);

//     if (!saved) {
//       return [];
//     }

//     const parsed = JSON.parse(saved);

//     return Array.isArray(parsed) ? parsed : [];
//   } catch (error) {
//     console.error("Gateway localStorage parse failed:", error);
//     return [];
//   }
// };

// const getGatewayName = (item = {}) => {
//   return (
//     item.gatewayName ||
//     item.businessPortfolioName ||
//     item.label ||
//     item.callProvider ||
//     "-"
//   );
// };

// const getGatewayType = (item = {}) => {
//   if (item.channel === "email") return item.gatewayType || "SMTP";
//   if (item.channel === "sms") return item.gatewayType || "SMS API";
//   if (item.channel === "whatsapp") return "Manual Setup";
//   if (item.channel === "agentcall") {
//     return item.callProvider === "SIP_TRUNK"
//       ? "SIP Trunk"
//       : item.callProvider || "Agent Call";
//   }

//   return item.gatewayType || "-";
// };

// const MessagingGateways = ({ defaultTab = "email" }) => {
//   const navigate = useNavigate();
//   const location = useLocation();

//   const [activeTab, setActiveTab] = useState(defaultTab);
//   const [gateways, setGateways] = useState(getStoredGateways);
//   const [search, setSearch] = useState("");
//   const [filterDate, setFilterDate] = useState("");
//   const [testEmail, setTestEmail] = useState("");
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [editingId, setEditingId] = useState(null);
//   const [form, setForm] = useState(defaultForms.email);
//   const [error, setError] = useState("");
//   const [viewGateway, setViewGateway] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [testLoading, setTestLoading] = useState(false);

//   const fetchEmailGateways = async () => {
//     try {
//       setLoading(true);

//       const response = await fetch(`${API_BASE_URL}/email-gateways`, {
//         method: "GET",
//         headers: getAuthHeaders(),
//       });

//       if (!response.ok) {
//         throw new Error(await getApiMessage(response));
//       }

//       const result = await response.json();
//       const emailGateways = (result.data || []).map(mapEmailGatewayFromApi);

//       setGateways((prev) => [
//         ...prev.filter((item) => item.channel !== "email"),
//         ...emailGateways,
//       ]);
//     } catch (err) {
//       console.error("Email gateways fetch failed:", err);
//       setError(err.message || "Failed to fetch email gateways");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     const currentTab = getActiveTabFromPath(location.pathname);

//     setActiveTab(currentTab);
//     setSearch("");
//     setFilterDate("");
//     setForm(defaultForms[currentTab]);

//     if (currentTab === "email") {
//       fetchEmailGateways();
//     }
//   }, [location.pathname]);

//   useEffect(() => {
//     const nonEmailGateways = gateways.filter(
//       (item) => item.channel !== "email",
//     );
//     localStorage.setItem(STORAGE_KEY, JSON.stringify(nonEmailGateways));
//   }, [gateways]);

//   const activeTabData = tabs.find((tab) => tab.key === activeTab);

//   const activeGateways = useMemo(() => {
//     return gateways.filter((item) => item.channel === activeTab);
//   }, [gateways, activeTab]);

//   const activeGatewaySummary = useMemo(() => {
//     const total = activeGateways.length;
//     const active = activeGateways.filter(
//       (item) => (item.status || "Active") === "Active",
//     ).length;
//     const inactive = total - active;
//     const defaultGateway = activeGateways.find((item) => item.isDefault);

//     return {
//       total,
//       active,
//       inactive,
//       defaultName: defaultGateway ? getGatewayName(defaultGateway) : "Not set",
//     };
//   }, [activeGateways]);

//   const filteredGateways = useMemo(() => {
//     return gateways
//       .filter((item) => item.channel === activeTab)
//       .filter((item) => {
//         if (!search.trim()) return true;

//         return JSON.stringify(item)
//           .toLowerCase()
//           .includes(search.toLowerCase());
//       })
//       .filter((item) => {
//         if (!filterDate) return true;
//         return item.createdAt?.slice(0, 10) === filterDate;
//       });
//   }, [gateways, activeTab, search, filterDate]);

//   const updateField = (name, value) => {
//     setForm((prev) => ({ ...prev, [name]: value }));
//   };

//   const openCreateModal = () => {
//     setEditingId(null);
//     setError("");

//     setForm({
//       ...defaultForms[activeTab],
//       isDefault: activeGateways.length === 0,
//     });

//     setIsModalOpen(true);
//   };

//   const openEditModal = (gateway) => {
//     setEditingId(gateway.id);
//     setError("");
//     setForm({
//       ...defaultForms[gateway.channel],
//       ...gateway,
//     });
//     setIsModalOpen(true);
//   };

//   const closeModal = () => {
//     setIsModalOpen(false);
//     setEditingId(null);
//     setError("");
//   };

//   const validateForm = () => {
//     if (activeTab === "email") {
//       if (
//         !form.gatewayName ||
//         !form.gatewayType ||
//         !form.host ||
//         !form.port ||
//         !form.encryption ||
//         !form.username ||
//         (!editingId && !form.password)
//       ) {
//         return "Please fill Gateway Name, Gateway Type, Host, Port, Encryption, Username and Password.";
//       }

//       if (Number(form.port) < 1 || Number(form.port) > 65535) {
//         return "Port must be between 1 and 65535.";
//       }
//     }

//     if (activeTab === "sms") {
//       if (!form.gatewayName) {
//         return "Please enter Gateway Name.";
//       }

//       if (form.apiMode === "builtin") {
//         if (!form.gatewayType) {
//           return "Please select Gateway Type.";
//         }

//         if (form.gatewayType === "Twilio") {
//           if (
//             !form.accountSid ||
//             !form.authToken ||
//             !form.fromNumber ||
//             !form.senderId
//           ) {
//             return "Please fill Account Sid, Auth Token, From Number and Sender Id.";
//           }
//         }

//         if (form.gatewayType === "Msg91") {
//           if (!form.apiUrl || !form.authKey || !form.flowId || !form.senderId) {
//             return "Please fill Api Url, Auth Key, Flow Id and Sender Id.";
//           }
//         }

//         if (form.gatewayType === "Infobip") {
//           if (!form.infobipBaseUrl || !form.infobipApiKey || !form.senderId) {
//             return "Please fill Infobip Base Url, Infobip Api Key and Sender Id.";
//           }
//         }
//       }

//       if (form.apiMode === "custom") {
//         if (!form.customApiUrl || !form.customApiMethod) {
//           return "Please fill Custom API URL and Method.";
//         }
//       }
//     }

//     if (activeTab === "whatsapp") {
//       if (
//         !form.businessPortfolioName ||
//         !form.userAccessToken ||
//         !form.phoneNumberId ||
//         !form.whatsappBusinessAccountId
//       ) {
//         return "Please fill Business Portfolio Name, Token, Phone Number Id and WhatsApp Business Account Id.";
//       }
//     }

//     if (activeTab === "agentcall") {
//       if (!form.callProvider) {
//         return "Please select Agent Call provider.";
//       }

//       if (form.callProvider === "Twilio") {
//         if (
//           !form.label ||
//           !form.phoneNumber ||
//           !form.twilioAccountSid ||
//           !form.twilioAuthToken
//         ) {
//           return "Please fill Label, Phone Number, Twilio Account SID and Twilio Auth Token.";
//         }
//       }

//       if (form.callProvider === "SIP_TRUNK") {
//         if (!form.label || !form.phoneNumber || !form.outboundAddress) {
//           return "Please fill Label, Phone Number and SIP Outbound Address.";
//         }
//       }
//     }

//     return "";
//   };

//   const buildEmailGatewayPayload = () => {
//     const payload = {
//       gatewayName: form.gatewayName.trim(),
//       gatewayType: form.gatewayType,
//       host: form.host.trim(),
//       driver: form.driver.trim(),
//       port: Number(form.port),
//       encryption: form.encryption,
//       username: form.username.trim(),
//       fromEmail: form.fromEmail.trim() || form.username.trim(),
//       fromName: form.fromName.trim(),
//       isActive: form.status ? form.status === "Active" : true,
//       isDefault: Boolean(form.isDefault),
//     };

//     if (form.password) {
//       payload.password = form.password;
//     }

//     return payload;
//   };

//   const saveGateway = async () => {
//     const validationError = validateForm();

//     if (validationError) {
//       setError(validationError);
//       return;
//     }

//     if (activeTab === "email") {
//       try {
//         setLoading(true);
//         setError("");

//         const payload = buildEmailGatewayPayload();

//         const url = editingId
//           ? `${API_BASE_URL}/email-gateways/${editingId}`
//           : `${API_BASE_URL}/email-gateways`;

//         const response = await fetch(url, {
//           method: editingId ? "PUT" : "POST",
//           headers: getAuthHeaders(),
//           body: JSON.stringify(payload),
//         });

//         if (!response.ok) {
//           throw new Error(await getApiMessage(response));
//         }

//         await fetchEmailGateways();
//         closeModal();
//         alert(editingId ? "Email gateway updated." : "Email gateway saved.");
//       } catch (err) {
//         setError(err.message || "Failed to save email gateway");
//       } finally {
//         setLoading(false);
//       }

//       return;
//     }

//     const tabGateways = gateways.filter((item) => item.channel === activeTab);

//     const finalData = {
//       ...form,
//       channel: activeTab,
//       gatewayName:
//         activeTab === "email"
//           ? form.gatewayName || form.username || form.host || "Email Gateway"
//           : form.gatewayName,
//       gatewayEmailAddress:
//         activeTab === "email"
//           ? form.gatewayEmailAddress || form.username || ""
//           : form.gatewayEmailAddress,
//       gatewayType:
//         activeTab === "agentcall" ? form.callProvider : form.gatewayType,
//       status: form.status || "Active",
//       isDefault: form.isDefault ?? tabGateways.length === 0,
//       createdAt: form.createdAt || new Date().toISOString(),
//     };

//     if (editingId) {
//       setGateways((prev) =>
//         prev.map((item) =>
//           item.id === editingId
//             ? {
//                 ...item,
//                 ...finalData,
//               }
//             : item,
//         ),
//       );
//     } else {
//       setGateways((prev) => [
//         ...prev,
//         {
//           ...finalData,
//           id: createId(),
//         },
//       ]);
//     }

//     closeModal();
//   };

//   const deleteGateway = async (id) => {
//     const confirmDelete = window.confirm(
//       "Are you sure you want to delete this gateway?",
//     );

//     if (!confirmDelete) return;

//     if (activeTab === "email") {
//       try {
//         const response = await fetch(`${API_BASE_URL}/email-gateways/${id}`, {
//           method: "DELETE",
//           headers: getAuthHeaders(),
//         });

//         if (!response.ok) {
//           throw new Error(await getApiMessage(response));
//         }

//         await fetchEmailGateways();
//         alert("Email gateway deleted.");
//       } catch (err) {
//         alert(err.message || "Failed to delete email gateway");
//       }

//       return;
//     }

//     setGateways((prev) => prev.filter((item) => item.id !== id));
//   };

//   const toggleStatus = async (id) => {
//     const currentGateway = gateways.find((item) => item.id === id);

//     if (!currentGateway) return;

//     if (activeTab === "email") {
//       try {
//         const response = await fetch(`${API_BASE_URL}/email-gateways/${id}`, {
//           method: "PUT",
//           headers: getAuthHeaders(),
//           body: JSON.stringify({
//             isActive: currentGateway.status !== "Active",
//           }),
//         });

//         if (!response.ok) {
//           throw new Error(await getApiMessage(response));
//         }

//         await fetchEmailGateways();
//       } catch (err) {
//         alert(err.message || "Failed to update gateway status");
//       }

//       return;
//     }

//     setGateways((prev) =>
//       prev.map((item) =>
//         item.id === id
//           ? {
//               ...item,
//               status: item.status === "Active" ? "Inactive" : "Active",
//             }
//           : item,
//       ),
//     );
//   };

//   const makeDefault = async (id) => {
//     if (activeTab === "email") {
//       try {
//         const response = await fetch(
//           `${API_BASE_URL}/email-gateways/${id}/default`,
//           {
//             method: "PUT",
//             headers: getAuthHeaders(),
//           },
//         );

//         if (!response.ok) {
//           throw new Error(await getApiMessage(response));
//         }

//         await fetchEmailGateways();
//         alert("Default email gateway updated.");
//       } catch (err) {
//         alert(err.message || "Failed to set default gateway");
//       }

//       return;
//     }

//     setGateways((prev) =>
//       prev.map((item) => {
//         if (item.channel !== activeTab) return item;

//         return {
//           ...item,
//           isDefault: item.id === id,
//         };
//       }),
//     );
//   };

//   const resetFilters = () => {
//     setSearch("");
//     setFilterDate("");
//     setTestEmail("");
//   };

//   const testDefaultGateway = async () => {
//     if (!testEmail.trim()) {
//       alert("Please enter test email address.");
//       return;
//     }

//     const defaultGateway = gateways.find(
//       (item) => item.channel === "email" && item.isDefault,
//     );

//     if (!defaultGateway) {
//       alert("No default email gateway found.");
//       return;
//     }

//     try {
//       setTestLoading(true);

//       const response = await fetch(
//         `${API_BASE_URL}/email-gateways/${defaultGateway.id}/test`,
//         {
//           method: "POST",
//           headers: getAuthHeaders(),
//           body: JSON.stringify({
//             testEmail: testEmail.trim(),
//           }),
//         },
//       );

//       if (!response.ok) {
//         throw new Error(await getApiMessage(response));
//       }

//       alert(`Test email sent successfully to ${testEmail}`);
//       await fetchEmailGateways();
//     } catch (err) {
//       alert(err.message || "Gateway test failed");
//     } finally {
//       setTestLoading(false);
//     }
//   };

//   const testUnsavedEmailGateway = async () => {
//     if (activeTab !== "email") return;

//     const validationError = validateForm();

//     if (validationError) {
//       setError(validationError);
//       return;
//     }

//     if (!testEmail.trim()) {
//       setError("Please enter test email address in the top test email box.");
//       return;
//     }

//     try {
//       setTestLoading(true);
//       setError("");

//       const response = await fetch(
//         `${API_BASE_URL}/email-gateways/test-config`,
//         {
//           method: "POST",
//           headers: getAuthHeaders(),
//           body: JSON.stringify({
//             ...buildEmailGatewayPayload(),
//             password: form.password,
//             testEmail: testEmail.trim(),
//           }),
//         },
//       );

//       if (!response.ok) {
//         throw new Error(await getApiMessage(response));
//       }

//       alert(`Test email sent successfully to ${testEmail}`);
//     } catch (err) {
//       setError(err.message || "Gateway test failed");
//     } finally {
//       setTestLoading(false);
//     }
//   };

//   const renderEmailForm = () => (
//     <div className="space-y-6">
//       <div className="rounded-[1.5rem] border border-[#E7E2D8] bg-[#FBF8F2] p-5">
//         <h3 className="text-base font-black text-[#0C1B3A]">
//           SMTP Gateway Configuration
//         </h3>
//         <p className="mt-1 text-sm font-medium text-slate-500">
//           Add your SMTP server details to send email notifications and lead
//           automation messages.
//         </p>
//       </div>

//       <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
//         <Field label="Gateway Name" required>
//           <Input
//             value={form.gatewayName}
//             onChange={(e) => updateField("gatewayName", e.target.value)}
//             placeholder="Example: mail"
//             autoComplete="off"
//           />
//         </Field>

//         <Field label="Gateway Type" required>
//           <Select
//             value={form.gatewayType}
//             onChange={(e) => updateField("gatewayType", e.target.value)}
//           >
//             <option value="">Select Gateway Type</option>
//             <option value="SMTP">SMTP</option>
//           </Select>
//         </Field>

//         <Field label="Host" required>
//           <Input
//             value={form.host}
//             onChange={(e) => updateField("host", e.target.value)}
//             placeholder="Example: smtp.gmail.com"
//             autoComplete="off"
//           />
//         </Field>

//         <Field label="Driver">
//           <Input
//             value={form.driver}
//             onChange={(e) => updateField("driver", e.target.value)}
//             placeholder="Example: nodemailer"
//             autoComplete="off"
//           />
//         </Field>

//         <Field label="Port" required>
//           <Input
//             type="number"
//             value={form.port}
//             onChange={(e) => updateField("port", e.target.value)}
//             placeholder="Example: 587"
//           />
//         </Field>

//         <Field label="Encryption" required>
//           <Select
//             value={form.encryption}
//             onChange={(e) => updateField("encryption", e.target.value)}
//           >
//             <option value="">Select Encryption</option>
//             <option value="TLS">Standard encryption (TLS)</option>
//             <option value="STARTTLS">STARTTLS</option>
//             <option value="SSL">Secure encryption (SSL)</option>
//             <option value="NONE">None</option>
//           </Select>
//         </Field>

//         <Field label="Username" required>
//           <Input
//             name="gateway_username"
//             value={form.username}
//             onChange={(e) => {
//               updateField("username", e.target.value);

//               if (!form.fromEmail) {
//                 updateField("fromEmail", e.target.value);
//               }
//             }}
//             placeholder="Enter username / email"
//             autoComplete="new-password"
//           />
//         </Field>

//         <Field
//           label={editingId ? "Password" : "Password"}
//           required={!editingId}
//         >
//           <Input
//             name="gateway_password"
//             type="password"
//             value={form.password}
//             onChange={(e) => updateField("password", e.target.value)}
//             placeholder={
//               editingId
//                 ? "Leave empty to keep old password"
//                 : "Enter password / app password"
//             }
//             autoComplete="new-password"
//           />
//         </Field>

//         <Field label="From Email">
//           <Input
//             value={form.fromEmail}
//             onChange={(e) => updateField("fromEmail", e.target.value)}
//             placeholder="Example: bharatastrosage@gmail.com"
//             autoComplete="off"
//           />
//         </Field>

//         <Field label="From Name">
//           <Input
//             value={form.fromName}
//             onChange={(e) => updateField("fromName", e.target.value)}
//             placeholder="Example: Shreyas One City"
//             autoComplete="off"
//           />
//         </Field>
//       </div>
//     </div>
//   );
//   const renderSmsForm = () => (
//     <div className="space-y-5">
//       <Field label="Gateway Name" required>
//         <Input
//           value={form.gatewayName}
//           onChange={(e) => updateField("gatewayName", e.target.value)}
//           placeholder="Enter Gateway Name"
//           autoComplete="off"
//         />
//       </Field>

//       <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
//         <Field label="Per Message Minimum Delay (Seconds)">
//           <Input
//             type="number"
//             value={form.perMessageMinDelay}
//             onChange={(e) => updateField("perMessageMinDelay", e.target.value)}
//             placeholder="0"
//           />
//         </Field>

//         <Field label="Per Message Maximum Delay (Seconds)">
//           <Input
//             type="number"
//             value={form.perMessageMaxDelay}
//             onChange={(e) => updateField("perMessageMaxDelay", e.target.value)}
//             placeholder="0"
//           />
//         </Field>

//         <Field label="Delay After Count">
//           <Input
//             type="number"
//             value={form.delayAfterCount}
//             onChange={(e) => updateField("delayAfterCount", e.target.value)}
//             placeholder="0"
//           />
//         </Field>

//         <Field label="Delay After Duration (Seconds)">
//           <Input
//             type="number"
//             value={form.delayAfterDuration}
//             onChange={(e) => updateField("delayAfterDuration", e.target.value)}
//             placeholder="0"
//           />
//         </Field>
//       </div>

//       <Field label="Reset After Count">
//         <Input
//           type="number"
//           value={form.resetAfterCount}
//           onChange={(e) => updateField("resetAfterCount", e.target.value)}
//           placeholder="0"
//         />
//       </Field>

//       <div className="flex overflow-hidden rounded-lg bg-slate-200">
//         <button
//           type="button"
//           onClick={() => updateField("apiMode", "builtin")}
//           className={`px-6 py-4 font-semibold ${
//             form.apiMode === "builtin"
//               ? "border-b-2 border-blue-600 bg-white text-blue-600"
//               : "text-slate-900"
//           }`}
//         >
//           Built-in API
//         </button>
//       </div>

//       {form.apiMode === "builtin" ? (
//         <div className="space-y-5">
//           <Field label="Gateway Type">
//             <Select
//               value={form.gatewayType}
//               onChange={(e) => {
//                 setForm((prev) => ({
//                   ...prev,
//                   gatewayType: e.target.value,

//                   accountSid: "",
//                   authToken: "",
//                   fromNumber: "",
//                   senderId: "",

//                   bulkContactLimit: "",
//                   apiUrl: "",
//                   authKey: "",
//                   flowId: "",

//                   infobipBaseUrl: "",
//                   infobipApiKey: "",
//                 }));
//               }}
//             >
//               <option value="">Select A Gateway</option>
//               <option value="Twilio">Twilio</option>
//               <option value="Msg91">Msg91</option>
//               <option value="Infobip">Infobip</option>
//             </Select>
//           </Field>

//           {form.gatewayType === "Twilio" && (
//             <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
//               <Field label="Account Sid" required>
//                 <Input
//                   value={form.accountSid}
//                   onChange={(e) => updateField("accountSid", e.target.value)}
//                   placeholder="Enter Account Sid"
//                   autoComplete="off"
//                 />
//               </Field>

//               <Field label="Auth Token" required>
//                 <Input
//                   value={form.authToken}
//                   onChange={(e) => updateField("authToken", e.target.value)}
//                   placeholder="Enter Auth Token"
//                   autoComplete="new-password"
//                 />
//               </Field>

//               <Field label="From Number" required>
//                 <Input
//                   value={form.fromNumber}
//                   onChange={(e) => updateField("fromNumber", e.target.value)}
//                   placeholder="Enter From Number"
//                   autoComplete="off"
//                 />
//               </Field>

//               <Field label="Sender Id" required>
//                 <Input
//                   value={form.senderId}
//                   onChange={(e) => updateField("senderId", e.target.value)}
//                   placeholder="Enter Sender Id"
//                   autoComplete="off"
//                 />
//               </Field>
//             </div>
//           )}

//           {form.gatewayType === "Msg91" && (
//             <div className="space-y-5">
//               <Field label="Bulk Contact Limit">
//                 <Input
//                   type="number"
//                   value={form.bulkContactLimit}
//                   onChange={(e) =>
//                     updateField("bulkContactLimit", e.target.value)
//                   }
//                   placeholder="Enter Bulk Contact Limit"
//                 />
//               </Field>

//               <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
//                 <Field label="Api Url" required>
//                   <Input
//                     value={form.apiUrl}
//                     onChange={(e) => updateField("apiUrl", e.target.value)}
//                     placeholder="Enter Api Url"
//                     autoComplete="off"
//                   />
//                 </Field>

//                 <Field label="Auth Key" required>
//                   <Input
//                     value={form.authKey}
//                     onChange={(e) => updateField("authKey", e.target.value)}
//                     placeholder="Enter Auth Key"
//                     autoComplete="new-password"
//                   />
//                 </Field>

//                 <Field label="Flow Id" required>
//                   <Input
//                     value={form.flowId}
//                     onChange={(e) => updateField("flowId", e.target.value)}
//                     placeholder="Enter Flow Id"
//                     autoComplete="off"
//                   />
//                 </Field>

//                 <Field label="Sender Id" required>
//                   <Input
//                     value={form.senderId}
//                     onChange={(e) => updateField("senderId", e.target.value)}
//                     placeholder="Enter Sender Id"
//                     autoComplete="off"
//                   />
//                 </Field>
//               </div>
//             </div>
//           )}

//           {form.gatewayType === "Infobip" && (
//             <div className="space-y-5">
//               <Field label="Bulk Contact Limit">
//                 <Input
//                   type="number"
//                   value={form.bulkContactLimit}
//                   onChange={(e) =>
//                     updateField("bulkContactLimit", e.target.value)
//                   }
//                   placeholder="Enter Bulk Contact Limit"
//                 />
//               </Field>

//               <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
//                 <Field label="Infobip Base Url" required>
//                   <Input
//                     value={form.infobipBaseUrl}
//                     onChange={(e) =>
//                       updateField("infobipBaseUrl", e.target.value)
//                     }
//                     placeholder="Enter Infobip Base Url"
//                     autoComplete="off"
//                   />
//                 </Field>

//                 <Field label="Infobip Api Key" required>
//                   <Input
//                     value={form.infobipApiKey}
//                     onChange={(e) =>
//                       updateField("infobipApiKey", e.target.value)
//                     }
//                     placeholder="Enter Infobip Api Key"
//                     autoComplete="new-password"
//                   />
//                 </Field>

//                 <Field label="Sender Id" required className="md:col-span-2">
//                   <Input
//                     value={form.senderId}
//                     onChange={(e) => updateField("senderId", e.target.value)}
//                     placeholder="Enter Sender Id"
//                     autoComplete="off"
//                   />
//                 </Field>
//               </div>
//             </div>
//           )}

//           <p className="text-sm font-medium text-blue-600">
//             ⓘ Hitting Save While This Tab On Will Save Built-in Gateway Data
//           </p>
//         </div>
//       ) : (
//         <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
//           <Field label="Custom API URL" required className="md:col-span-2">
//             <Input
//               value={form.customApiUrl}
//               onChange={(e) => updateField("customApiUrl", e.target.value)}
//               placeholder="Enter API URL"
//               autoComplete="off"
//             />
//           </Field>

//           <Field label="Method" required>
//             <Select
//               value={form.customApiMethod}
//               onChange={(e) => updateField("customApiMethod", e.target.value)}
//             >
//               <option value="">Select Method</option>
//               <option value="POST">POST</option>
//               <option value="GET">GET</option>
//             </Select>
//           </Field>

//           <Field label="API Key">
//             <Input
//               value={form.customApiKey}
//               onChange={(e) => updateField("customApiKey", e.target.value)}
//               placeholder="Enter API Key"
//               autoComplete="new-password"
//             />
//           </Field>
//         </div>
//       )}
//     </div>
//   );

//   const renderWhatsAppForm = () => (
//     <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
//       <Field label="Business Portfolio Name" required className="md:col-span-2">
//         <Input
//           value={form.businessPortfolioName}
//           onChange={(e) => updateField("businessPortfolioName", e.target.value)}
//           placeholder="Add A Name For Your Business Portfolio"
//           autoComplete="off"
//         />
//       </Field>

//       <Field label="Per Message Minimum Delay (Seconds)">
//         <Input
//           type="number"
//           value={form.perMessageMinDelay}
//           onChange={(e) => updateField("perMessageMinDelay", e.target.value)}
//           placeholder="Example: 0.5"
//         />
//       </Field>

//       <Field label="Per Message Maximum Delay (Seconds)">
//         <Input
//           type="number"
//           value={form.perMessageMaxDelay}
//           onChange={(e) => updateField("perMessageMaxDelay", e.target.value)}
//           placeholder="Example: 1"
//         />
//       </Field>

//       <Field label="Delay After Count">
//         <Input
//           type="number"
//           value={form.delayAfterCount}
//           onChange={(e) => updateField("delayAfterCount", e.target.value)}
//           placeholder="Example: pause after 50 messages"
//         />
//       </Field>

//       <Field label="Delay After Duration (Seconds)">
//         <Input
//           type="number"
//           value={form.delayAfterDuration}
//           onChange={(e) => updateField("delayAfterDuration", e.target.value)}
//           placeholder="Example: pause for 5 seconds"
//         />
//       </Field>

//       <Field label="Reset After Count" className="md:col-span-2">
//         <Input
//           type="number"
//           value={form.resetAfterCount}
//           onChange={(e) => updateField("resetAfterCount", e.target.value)}
//           placeholder="Example: reset after 200 messages"
//         />
//       </Field>

//       <Field label="User Access Token" required className="md:col-span-2">
//         <Input
//           value={form.userAccessToken}
//           onChange={(e) => updateField("userAccessToken", e.target.value)}
//           placeholder="Enter the User Access Token"
//           autoComplete="new-password"
//         />
//       </Field>

//       <Field label="Phone Number Id" required>
//         <Input
//           value={form.phoneNumberId}
//           onChange={(e) => updateField("phoneNumberId", e.target.value)}
//           placeholder="Enter the Phone Number Id"
//           autoComplete="off"
//         />
//       </Field>

//       <Field label="WhatsApp Business Account Id" required>
//         <Input
//           value={form.whatsappBusinessAccountId}
//           onChange={(e) =>
//             updateField("whatsappBusinessAccountId", e.target.value)
//           }
//           placeholder="Enter the WhatsApp Business Account Id"
//           autoComplete="off"
//         />
//       </Field>
//     </div>
//   );

//   const renderAgentCallForm = () => (
//     <div className="space-y-5">
//       <Field label="Agent Call Type" required>
//         <Select
//           value={form.callProvider}
//           onChange={(e) => {
//             setForm((prev) => ({
//               ...defaultForms.agentcall,
//               callProvider: e.target.value,
//             }));
//           }}
//         >
//           <option value="">Select Agent Call Type</option>
//           <option value="Twilio">Twilio</option>
//           <option value="SIP_TRUNK">SIP Trunk</option>
//         </Select>
//       </Field>

//       {form.callProvider === "Twilio" && (
//         <div className="space-y-5">
//           <Field label="Label" required>
//             <Input
//               value={form.label}
//               onChange={(e) => updateField("label", e.target.value)}
//               placeholder="Easy to identify name of the phone number"
//               autoComplete="off"
//             />
//           </Field>

//           <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
//             <Field label="Country">
//               <Select
//                 value={form.countryCode}
//                 onChange={(e) => updateField("countryCode", e.target.value)}
//               >
//                 <option value="+1 Canada">+1 Canada</option>
//                 <option value="+91 India">+91 India</option>
//                 <option value="+1 USA">+1 USA</option>
//               </Select>
//             </Field>

//             <Field label="Phone Number" required>
//               <Input
//                 value={form.phoneNumber}
//                 onChange={(e) => updateField("phoneNumber", e.target.value)}
//                 placeholder="1234567890"
//                 autoComplete="off"
//               />
//             </Field>
//           </div>

//           <Field label="Twilio Account SID" required>
//             <Input
//               value={form.twilioAccountSid}
//               onChange={(e) => updateField("twilioAccountSid", e.target.value)}
//               placeholder="Your Twilio Account SID"
//               autoComplete="new-password"
//             />
//           </Field>

//           <Field label="Twilio Auth Token" required>
//             <Input
//               value={form.twilioAuthToken}
//               onChange={(e) => updateField("twilioAuthToken", e.target.value)}
//               placeholder="Your Twilio Auth Token"
//               autoComplete="new-password"
//             />
//           </Field>
//         </div>
//       )}

//       {form.callProvider === "SIP_TRUNK" && (
//         <div className="space-y-6">
//           <div>
//             <h3 className="mb-3 text-lg font-bold text-slate-900">
//               Basic Information
//             </h3>

//             <Field label="Label" required>
//               <Input
//                 value={form.label}
//                 onChange={(e) => updateField("label", e.target.value)}
//                 placeholder="Easy to identify name of the phone number"
//                 autoComplete="off"
//               />
//             </Field>

//             <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
//               <Field label="Country">
//                 <Select
//                   value={form.countryCode}
//                   onChange={(e) => updateField("countryCode", e.target.value)}
//                 >
//                   <option value="+1 Canada">+1 Canada</option>
//                   <option value="+91 India">+91 India</option>
//                   <option value="+1 USA">+1 USA</option>
//                 </Select>
//               </Field>

//               <Field label="Phone Number" required>
//                 <Input
//                   value={form.phoneNumber}
//                   onChange={(e) => updateField("phoneNumber", e.target.value)}
//                   placeholder="2025550123 or SIP extension"
//                   autoComplete="off"
//                 />
//               </Field>
//             </div>
//           </div>

//           <div>
//             <h3 className="mb-1 text-lg font-bold text-slate-900">
//               Inbound Trunk Configuration
//             </h3>
//             <p className="mb-4 text-sm text-slate-500">
//               Configuration for receiving calls via SIP trunk
//             </p>

//             <Field label="Media Encryption">
//               <Select
//                 value={form.inboundMediaEncryption}
//                 onChange={(e) =>
//                   updateField("inboundMediaEncryption", e.target.value)
//                 }
//               >
//                 <option value="Allowed">Allowed</option>
//                 <option value="Required">Required</option>
//                 <option value="Disabled">Disabled</option>
//               </Select>
//             </Field>

//             <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
//               <Field label="Username (Optional)">
//                 <Input
//                   value={form.inboundUsername}
//                   onChange={(e) =>
//                     updateField("inboundUsername", e.target.value)
//                   }
//                   placeholder="SIP trunk username"
//                   autoComplete="off"
//                 />
//               </Field>

//               <Field label="Password (Optional)">
//                 <Input
//                   type="password"
//                   value={form.inboundPassword}
//                   onChange={(e) =>
//                     updateField("inboundPassword", e.target.value)
//                   }
//                   placeholder="SIP trunk password"
//                   autoComplete="new-password"
//                 />
//               </Field>
//             </div>
//           </div>

//           <div>
//             <h3 className="mb-1 text-lg font-bold text-slate-900">
//               Outbound Trunk Configuration
//             </h3>
//             <p className="mb-4 text-sm text-slate-500">
//               Configuration for making outbound calls via your SIP provider
//             </p>

//             <Field label="Address" required>
//               <Input
//                 value={form.outboundAddress}
//                 onChange={(e) => updateField("outboundAddress", e.target.value)}
//                 placeholder="sip.telnyx.com"
//                 autoComplete="off"
//               />
//             </Field>

//             <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
//               <Field label="Transport">
//                 <Select
//                   value={form.outboundTransport}
//                   onChange={(e) =>
//                     updateField("outboundTransport", e.target.value)
//                   }
//                 >
//                   <option value="TCP">TCP Recommended</option>
//                   <option value="UDP">UDP</option>
//                   <option value="TLS">TLS</option>
//                 </Select>
//               </Field>

//               <Field label="Media Encryption">
//                 <Select
//                   value={form.outboundMediaEncryption}
//                   onChange={(e) =>
//                     updateField("outboundMediaEncryption", e.target.value)
//                   }
//                 >
//                   <option value="Allowed">Allowed</option>
//                   <option value="Required">Required</option>
//                   <option value="Disabled">Disabled</option>
//                 </Select>
//               </Field>
//             </div>

//             <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
//               <Field label="Username (Optional)">
//                 <Input
//                   value={form.outboundUsername}
//                   onChange={(e) =>
//                     updateField("outboundUsername", e.target.value)
//                   }
//                   placeholder="SIP trunk username"
//                   autoComplete="off"
//                 />
//               </Field>

//               <Field label="Password (Optional)">
//                 <Input
//                   type="password"
//                   value={form.outboundPassword}
//                   onChange={(e) =>
//                     updateField("outboundPassword", e.target.value)
//                   }
//                   placeholder="SIP trunk password"
//                   autoComplete="new-password"
//                 />
//               </Field>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );

//   const renderModalBody = () => {
//     if (activeTab === "email") return renderEmailForm();
//     if (activeTab === "sms") return renderSmsForm();
//     if (activeTab === "whatsapp") return renderWhatsAppForm();
//     return renderAgentCallForm();
//   };

//   const getTableTitle = () => {
//     if (activeTab === "email") return "Email Gateways";
//     if (activeTab === "sms") return "Contacts";
//     if (activeTab === "whatsapp") return "WhatsApp Cloud APIs";
//     return "Agent Call Gateways";
//   };

//   const renderTableActions = () => {
//     const addLabel =
//       activeTab === "email"
//         ? "Add Gateway"
//         : activeTab === "sms"
//           ? "Add Gateway"
//           : activeTab === "whatsapp"
//             ? "Add WhatsApp API"
//             : "Add Agent Call";

//     return (
//       <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
//         {activeTab === "email" && (
//           <div className="flex overflow-hidden rounded-2xl border border-[#E7E2D8] bg-[#FBF8F2] shadow-sm">
//             <input
//               value={testEmail}
//               onChange={(e) => setTestEmail(e.target.value)}
//               placeholder="Type test email address"
//               className="min-w-[260px] bg-transparent px-4 py-3 text-sm font-medium text-slate-700 outline-none placeholder:text-slate-400"
//             />

//             <button
//               type="button"
//               onClick={testDefaultGateway}
//               disabled={testLoading}
//               className="bg-emerald-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
//             >
//               {testLoading ? "Testing..." : "Test Gateway"}
//             </button>
//           </div>
//         )}

//         <button
//           type="button"
//           onClick={openCreateModal}
//           className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0C1B3A] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#0C1B3A]/10 transition hover:-translate-y-0.5 hover:bg-[#10264F] active:translate-y-0"
//         >
//           <Plus size={18} />
//           {addLabel}
//         </button>
//       </div>
//     );
//   };

//   const renderOptionButtons = (item, showView = false) => (
//     <div className="flex items-center gap-2">
//       {showView && (
//         <button
//           type="button"
//           onClick={() => setViewGateway(item)}
//           className="inline-flex items-center gap-1.5 rounded-xl border border-sky-100 bg-sky-50 px-3 py-2 text-xs font-bold text-sky-700 transition hover:bg-sky-100"
//         >
//           <Eye size={15} />
//           View
//         </button>
//       )}

//       <button
//         type="button"
//         onClick={() => openEditModal(item)}
//         className="rounded-xl border border-violet-100 bg-violet-50 p-2 text-violet-700 transition hover:bg-violet-100"
//         title="Edit"
//       >
//         <Pencil size={16} />
//       </button>

//       <button
//         type="button"
//         onClick={() => deleteGateway(item.id)}
//         className="rounded-xl border border-red-100 bg-red-50 p-2 text-red-600 transition hover:bg-red-100"
//         title="Delete"
//       >
//         <Trash2 size={16} />
//       </button>
//     </div>
//   );

//   const renderDefaultButton = (item) => (
//     <button
//       type="button"
//       onClick={() => makeDefault(item.id)}
//       className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
//         item.isDefault
//           ? "bg-[#FFF3C4] text-[#9A6A00] ring-1 ring-[#E4B43A]/30"
//           : "bg-slate-100 text-slate-500 hover:bg-[#FFF3C4] hover:text-[#9A6A00]"
//       }`}
//     >
//       <Star size={13} />
//       {item.isDefault ? "Default" : "Set Default"}
//     </button>
//   );

//   const renderStatusButton = (item) => {
//     const isActive = (item.status || "Active") === "Active";

//     return (
//       <button
//         type="button"
//         onClick={() => toggleStatus(item.id)}
//         className={`inline-flex rounded-full px-3 py-1.5 text-xs font-bold transition ${
//           isActive
//             ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100"
//             : "bg-red-50 text-red-700 ring-1 ring-red-200 hover:bg-red-100"
//         }`}
//       >
//         {isActive ? "Active" : "Inactive"}
//       </button>
//     );
//   };

//   const renderTable = () => {
//     if (activeTab === "email") {
//       return (
//         <div className="overflow-x-auto">
//           <table className="w-full min-w-[850px] text-left text-sm">
//             <thead className="border-t bg-slate-50 text-blue-600">
//               <tr>
//                 <th className="px-5 py-4">Gateway Name</th>
//                 <th className="px-5 py-4">Gateway Type</th>
//                 <th className="px-5 py-4">Default</th>
//                 <th className="px-5 py-4">Status</th>
//                 <th className="px-5 py-4">Option</th>
//               </tr>
//             </thead>

//             <tbody>
//               {filteredGateways.length === 0 ? (
//                 <tr>
//                   <td
//                     colSpan={5}
//                     className="px-5 py-10 text-center text-sm text-slate-500"
//                   >
//                     No Data Found
//                   </td>
//                 </tr>
//               ) : (
//                 filteredGateways.map((item) => (
//                   <tr key={item.id} className="border-t">
//                     <td className="px-5 py-4 font-medium">
//                       {getGatewayName(item)}
//                     </td>

//                     <td className="px-5 py-4">{item.gatewayType}</td>

//                     <td className="px-5 py-4">{renderDefaultButton(item)}</td>

//                     <td className="px-5 py-4">{renderStatusButton(item)}</td>

//                     <td className="px-5 py-4">
//                       {renderOptionButtons(item, true)}
//                     </td>
//                   </tr>
//                 ))
//               )}
//             </tbody>
//           </table>
//         </div>
//       );
//     }

//     if (activeTab === "sms") {
//       return (
//         <div className="overflow-x-auto">
//           <table className="w-full min-w-[950px] text-left text-sm">
//             <thead className="border-t bg-slate-50 text-blue-600">
//               <tr>
//                 <th className="px-5 py-4">
//                   <input type="checkbox" className="h-4 w-4" />
//                 </th>
//                 <th className="px-5 py-4">SL No.</th>
//                 <th className="px-5 py-4">Gateway Name</th>
//                 <th className="px-5 py-4">Gateway Type</th>
//                 <th className="px-5 py-4">Default</th>
//                 <th className="px-5 py-4">Status</th>
//                 <th className="px-5 py-4">Option</th>
//               </tr>
//             </thead>

//             <tbody>
//               {filteredGateways.length === 0 ? (
//                 <tr>
//                   <td
//                     colSpan={7}
//                     className="px-5 py-10 text-center text-sm text-slate-500"
//                   >
//                     No Data Found
//                   </td>
//                 </tr>
//               ) : (
//                 filteredGateways.map((item, index) => (
//                   <tr key={item.id} className="border-t">
//                     <td className="px-5 py-4">
//                       <input type="checkbox" className="h-4 w-4" />
//                     </td>

//                     <td className="px-5 py-4">{index + 1}</td>

//                     <td className="px-5 py-4 font-medium">
//                       {item.gatewayName}
//                     </td>

//                     <td className="px-5 py-4">{item.gatewayType}</td>

//                     <td className="px-5 py-4">{renderDefaultButton(item)}</td>

//                     <td className="px-5 py-4">{renderStatusButton(item)}</td>

//                     <td className="px-5 py-4">
//                       {renderOptionButtons(item, false)}
//                     </td>
//                   </tr>
//                 ))
//               )}
//             </tbody>
//           </table>
//         </div>
//       );
//     }

//     if (activeTab === "agentcall") {
//       return (
//         <div className="overflow-x-auto">
//           <table className="w-full min-w-[900px] text-left text-sm">
//             <thead className="border-t bg-slate-50 text-blue-600">
//               <tr>
//                 <th className="px-5 py-4">Label</th>
//                 <th className="px-5 py-4">Provider</th>
//                 <th className="px-5 py-4">Phone Number</th>
//                 <th className="px-5 py-4">Status</th>
//                 <th className="px-5 py-4">Option</th>
//               </tr>
//             </thead>

//             <tbody>
//               {filteredGateways.length === 0 ? (
//                 <tr>
//                   <td
//                     colSpan={5}
//                     className="px-5 py-10 text-center text-sm text-slate-500"
//                   >
//                     No Data Found
//                   </td>
//                 </tr>
//               ) : (
//                 filteredGateways.map((item) => (
//                   <tr key={item.id} className="border-t">
//                     <td className="px-5 py-4 font-medium">{item.label}</td>

//                     <td className="px-5 py-4">
//                       {item.callProvider === "SIP_TRUNK"
//                         ? "SIP Trunk"
//                         : "Twilio"}
//                     </td>

//                     <td className="px-5 py-4">
//                       {item.countryCode} {item.phoneNumber}
//                     </td>

//                     <td className="px-5 py-4">{renderStatusButton(item)}</td>

//                     <td className="px-5 py-4">
//                       {renderOptionButtons(item, false)}
//                     </td>
//                   </tr>
//                 ))
//               )}
//             </tbody>
//           </table>
//         </div>
//       );
//     }

//     return (
//       <div className="overflow-x-auto">
//         <table className="w-full min-w-[850px] text-left text-sm">
//           {" "}
//           <thead className="bg-[#F8F5EF] text-xs uppercase tracking-wide text-slate-500">
//             {" "}
//             <tr>
//               <th className="px-5 py-4">Business Account Name</th>
//               <th className="px-5 py-4">Setup Method</th>
//               <th className="px-5 py-4">Templates</th>
//               <th className="px-5 py-4">Option</th>
//             </tr>
//           </thead>
//           <tbody>
//             {filteredGateways.length === 0 ? (
//               <tr>
//                 <td colSpan={4} className="px-5 py-6 text-sm text-red-500">
//                   No Data Available
//                 </td>
//               </tr>
//             ) : (
//               filteredGateways.map((item) => (
//                 <tr
//                   key={item.id}
//                   className="border-t border-slate-100 transition hover:bg-[#FBF8F2]"
//                 >
//                   {" "}
//                   <td className="px-5 py-4 font-medium">
//                     {item.businessPortfolioName}
//                   </td>
//                   <td className="px-5 py-4">Manual</td>
//                   <td className="px-5 py-4">0</td>
//                   <td className="px-5 py-4">
//                     {renderOptionButtons(item, false)}
//                   </td>
//                 </tr>
//               ))
//             )}
//           </tbody>
//         </table>
//       </div>
//     );
//   };

//   return (
//     <div className="min-h-screen bg-[#F6F1E8]">
//       <div className="space-y-6">
//         <section className="overflow-hidden rounded-[2rem] bg-[#0C1B3A] p-7 text-white shadow-xl">
//           <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
//             <div>
//               <p className="text-[11px] font-bold uppercase tracking-[0.35em] text-[#C89B3C]">
//                 Shreyas One City
//               </p>

//               <h1 className="mt-3 text-3xl font-black tracking-tight">
//                 {activeTabData?.title}
//               </h1>

//               <p className="mt-3 max-w-2xl text-sm font-medium leading-6 text-white/70">
//                 Configure and manage communication gateways for email, SMS,
//                 WhatsApp Cloud API, and agent calling from one secure dashboard.
//               </p>
//             </div>

//             <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:min-w-[520px]">
//               <div className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/10">
//                 <p className="text-xs text-white/60">Total</p>
//                 <h3 className="mt-2 text-2xl font-black">
//                   {activeGatewaySummary.total}
//                 </h3>
//               </div>

//               <div className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/10">
//                 <p className="text-xs text-white/60">Active</p>
//                 <h3 className="mt-2 text-2xl font-black text-emerald-300">
//                   {activeGatewaySummary.active}
//                 </h3>
//               </div>

//               <div className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/10">
//                 <p className="text-xs text-white/60">Inactive</p>
//                 <h3 className="mt-2 text-2xl font-black text-red-300">
//                   {activeGatewaySummary.inactive}
//                 </h3>
//               </div>

//               <div className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/10">
//                 <p className="text-xs text-white/60">Default</p>
//                 <h3 className="mt-2 truncate text-sm font-black">
//                   {activeGatewaySummary.defaultName}
//                 </h3>
//               </div>
//             </div>
//           </div>
//         </section>

//         <section className="rounded-[2rem] border border-[#E7E2D8] bg-white p-4 shadow-sm">
//           <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
//             {tabs.map((tab) => {
//               const Icon = tab.icon;
//               const isActive = activeTab === tab.key;

//               return (
//                 <button
//                   key={tab.key}
//                   type="button"
//                   onClick={() => navigate(tab.path)}
//                   className={`group flex items-center gap-4 rounded-2xl border p-4 text-left transition ${
//                     isActive
//                       ? "border-[#C89B3C] bg-[#FFF8E7] shadow-md"
//                       : "border-[#E7E2D8] bg-[#FBF8F2] hover:border-[#C89B3C]/40 hover:bg-white"
//                   }`}
//                 >
//                   <span
//                     className={`grid h-12 w-12 place-items-center rounded-2xl transition ${
//                       isActive
//                         ? "bg-[#C89B3C] text-[#0C1B3A]"
//                         : "bg-white text-slate-500 group-hover:text-[#C89B3C]"
//                     }`}
//                   >
//                     <Icon size={21} />
//                   </span>

//                   <span className="min-w-0">
//                     <span className="block truncate text-sm font-black text-[#0C1B3A]">
//                       {tab.label}
//                     </span>
//                     <span className="mt-1 block truncate text-xs font-medium text-slate-500">
//                       Manage {tab.label.toLowerCase()}
//                     </span>
//                   </span>
//                 </button>
//               );
//             })}
//           </div>
//         </section>

//         <section className="rounded-[2rem] border border-[#E7E2D8] bg-white p-5 shadow-sm">
//           <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
//             <div className="relative w-full xl:max-w-md">
//               <Search
//                 size={18}
//                 className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
//               />

//               <input
//                 value={search}
//                 onChange={(e) => setSearch(e.target.value)}
//                 placeholder="Search gateway name, provider, host..."
//                 className="w-full rounded-2xl border border-[#E7E2D8] bg-[#FBF8F2] py-3 pl-12 pr-4 text-sm font-medium text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#C89B3C] focus:bg-white focus:ring-4 focus:ring-[#C89B3C]/10"
//               />
//             </div>

//             <div className="flex flex-col gap-3 md:flex-row md:items-center">
//               <div className="relative">
//                 <input
//                   type="date"
//                   value={filterDate}
//                   onChange={(e) => setFilterDate(e.target.value)}
//                   className="w-full rounded-2xl border border-[#E7E2D8] bg-[#FBF8F2] px-4 py-3 pr-10 text-sm font-medium text-slate-700 outline-none transition focus:border-[#C89B3C] focus:bg-white focus:ring-4 focus:ring-[#C89B3C]/10 md:w-[220px]"
//                 />

//                 <CalendarDays
//                   size={17}
//                   className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
//                 />
//               </div>

//               <button
//                 type="button"
//                 className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[#E7E2D8] bg-white px-5 py-3 text-sm font-bold text-[#0C1B3A] transition hover:bg-[#FBF8F2]"
//               >
//                 <Filter size={17} />
//                 Filter
//               </button>

//               <button
//                 type="button"
//                 onClick={resetFilters}
//                 className="inline-flex items-center justify-center gap-2 rounded-2xl bg-red-50 px-5 py-3 text-sm font-bold text-red-600 ring-1 ring-red-100 transition hover:bg-red-100"
//               >
//                 <RotateCcw size={17} />
//                 Reset
//               </button>
//             </div>
//           </div>
//         </section>

//         <section className="overflow-hidden rounded-[2rem] border border-[#E7E2D8] bg-white shadow-sm">
//           <div className="flex flex-col gap-4 border-b border-[#E7E2D8] bg-[#FBF8F2] px-6 py-5 xl:flex-row xl:items-center xl:justify-between">
//             <div>
//               <h2 className="text-xl font-black text-[#0C1B3A]">
//                 {getTableTitle()}
//               </h2>
//               <p className="mt-1 text-sm font-medium text-slate-500">
//                 {filteredGateways.length} gateway
//                 {filteredGateways.length === 1 ? "" : "s"} found
//               </p>
//             </div>

//             {renderTableActions()}
//           </div>

//           <div className="bg-white">{renderTable()}</div>
//         </section>
//       </div>
//       {isModalOpen && (
//         <Modal
//           title={
//             editingId
//               ? `Edit ${activeTabData?.title}`
//               : activeTab === "email"
//                 ? "Add Email Gateway"
//                 : activeTab === "sms"
//                   ? "Add SMS Gateway"
//                   : activeTab === "whatsapp"
//                     ? "Add WhatsApp Business Account Manually"
//                     : "Add Agent Call Gateway"
//           }
//           onClose={closeModal}
//           onSave={saveGateway}
//           onTest={testUnsavedEmailGateway}
//           error={error}
//           loading={loading}
//           testLoading={testLoading}
//           showTestButton={activeTab === "email"}
//         >
//           {renderModalBody()}
//         </Modal>
//       )}

//       {viewGateway && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
//           <div className="w-full max-w-2xl rounded-xl bg-white shadow-2xl">
//             <div className="flex items-center justify-between border-b px-6 py-5">
//               <h2 className="text-xl font-bold text-slate-900">
//                 Gateway Details
//               </h2>

//               <button
//                 type="button"
//                 onClick={() => setViewGateway(null)}
//                 className="rounded-full p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
//               >
//                 <X size={22} />
//               </button>
//             </div>

//             <div className="grid grid-cols-1 gap-4 px-6 py-5 md:grid-cols-2">
//               <div>
//                 <p className="text-xs font-semibold text-slate-500">
//                   Gateway Name
//                 </p>
//                 <p className="mt-1 font-bold text-slate-900">
//                   {viewGateway.gatewayName || "-"}
//                 </p>
//               </div>

//               <div>
//                 <p className="text-xs font-semibold text-slate-500">
//                   Gateway Type
//                 </p>
//                 <p className="mt-1 font-bold text-slate-900">
//                   {viewGateway.gatewayType || "-"}
//                 </p>
//               </div>

//               <div>
//                 <p className="text-xs font-semibold text-slate-500">Default</p>
//                 <p className="mt-1 font-bold text-slate-900">
//                   {viewGateway.isDefault ? "Default" : "Not Default"}
//                 </p>
//               </div>

//               <div>
//                 <p className="text-xs font-semibold text-slate-500">Status</p>
//                 <p className="mt-1 font-bold text-slate-900">
//                   {viewGateway.status || "Active"}
//                 </p>
//               </div>

//               <div>
//                 <p className="text-xs font-semibold text-slate-500">
//                   Email Address
//                 </p>
//                 <p className="mt-1 font-bold text-slate-900">
//                   {viewGateway.gatewayEmailAddress || "-"}
//                 </p>
//               </div>

//               <div>
//                 <p className="text-xs font-semibold text-slate-500">Host</p>
//                 <p className="mt-1 font-bold text-slate-900">
//                   {viewGateway.host || "-"}
//                 </p>
//               </div>

//               <div>
//                 <p className="text-xs font-semibold text-slate-500">Port</p>
//                 <p className="mt-1 font-bold text-slate-900">
//                   {viewGateway.port || "-"}
//                 </p>
//               </div>

//               <div>
//                 <p className="text-xs font-semibold text-slate-500">
//                   Encryption
//                 </p>
//                 <p className="mt-1 font-bold text-slate-900">
//                   {viewGateway.encryption || "-"}
//                 </p>
//               </div>
//             </div>

//             <div className="flex justify-end border-t px-6 py-4">
//               <button
//                 type="button"
//                 onClick={() => setViewGateway(null)}
//                 className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
//               >
//                 Close
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default MessagingGateways;
