import React, { useState } from "react";
import { MessageSquareText, Plus } from "lucide-react";
import { Field, Input, Select, Modal, PageHeader } from "./GatewayShared";

const defaultForm = {
  gatewayName: "",
  gatewayType: "",
  accountSid: "",
  authToken: "",
  fromNumber: "",
  senderId: "",
  apiUrl: "",
  authKey: "",
  flowId: "",
  infobipBaseUrl: "",
  infobipApiKey: "",
};

const SmsApiGateways = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState(defaultForm);

  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const saveGateway = () => {
    console.log("SMS Gateway Data:", form);
    setIsModalOpen(false);
    setForm(defaultForm);
  };

  return (
    <div className="min-h-screen bg-[#F6F1E8]">
      <div className="space-y-6">
        <PageHeader
          title="SMS API Gateways"
          description="Configure SMS providers like Twilio, MSG91, and Infobip for lead automation and notifications."
        />

        <section className="rounded-[2rem] border border-[#E7E2D8] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#FFF3C4] text-[#0C1B3A]">
                <MessageSquareText size={22} />
              </span>

              <div>
                <h2 className="text-xl font-black text-[#0C1B3A]">
                  SMS API Gateway
                </h2>
                <p className="text-sm font-medium text-slate-500">
                  Add SMS provider credentials and sender details.
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#0C1B3A] px-5 py-3 text-sm font-bold text-white"
            >
              <Plus size={18} />
              Add SMS Gateway
            </button>
          </div>
        </section>

        <section className="rounded-[2rem] border border-[#E7E2D8] bg-white p-6 shadow-sm">
          <h3 className="text-lg font-black text-[#0C1B3A]">SMS Gateways</h3>
          <p className="mt-4 text-center text-sm text-slate-500">
            No Data Found
          </p>
        </section>
      </div>

      {isModalOpen && (
        <Modal
          title="Add SMS API Gateway"
          onClose={() => setIsModalOpen(false)}
          onSave={saveGateway}
        >
          <div className="space-y-5">
            <Field label="Gateway Name" required>
              <Input
                value={form.gatewayName}
                onChange={(e) => updateField("gatewayName", e.target.value)}
                placeholder="Example: Twilio SMS"
              />
            </Field>

            <Field label="Gateway Type" required>
              <Select
                value={form.gatewayType}
                onChange={(e) => updateField("gatewayType", e.target.value)}
              >
                <option value="">Select Gateway</option>
                <option value="Twilio">Twilio</option>
                <option value="Msg91">MSG91</option>
                <option value="Infobip">Infobip</option>
              </Select>
            </Field>

            {form.gatewayType === "Twilio" && (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <Field label="Account SID" required>
                  <Input
                    value={form.accountSid}
                    onChange={(e) => updateField("accountSid", e.target.value)}
                    placeholder="Enter Account SID"
                  />
                </Field>

                <Field label="Auth Token" required>
                  <Input
                    type="password"
                    value={form.authToken}
                    onChange={(e) => updateField("authToken", e.target.value)}
                    placeholder="Enter Auth Token"
                  />
                </Field>

                <Field label="From Number" required>
                  <Input
                    value={form.fromNumber}
                    onChange={(e) => updateField("fromNumber", e.target.value)}
                    placeholder="+1234567890"
                  />
                </Field>

                <Field label="Sender ID" required>
                  <Input
                    value={form.senderId}
                    onChange={(e) => updateField("senderId", e.target.value)}
                    placeholder="SOCITY"
                  />
                </Field>
              </div>
            )}

            {form.gatewayType === "Msg91" && (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <Field label="API URL" required>
                  <Input
                    value={form.apiUrl}
                    onChange={(e) => updateField("apiUrl", e.target.value)}
                    placeholder="Enter MSG91 API URL"
                  />
                </Field>

                <Field label="Auth Key" required>
                  <Input
                    type="password"
                    value={form.authKey}
                    onChange={(e) => updateField("authKey", e.target.value)}
                    placeholder="Enter Auth Key"
                  />
                </Field>

                <Field label="Flow ID" required>
                  <Input
                    value={form.flowId}
                    onChange={(e) => updateField("flowId", e.target.value)}
                    placeholder="Enter Flow ID"
                  />
                </Field>

                <Field label="Sender ID" required>
                  <Input
                    value={form.senderId}
                    onChange={(e) => updateField("senderId", e.target.value)}
                    placeholder="SOCITY"
                  />
                </Field>
              </div>
            )}

            {form.gatewayType === "Infobip" && (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <Field label="Infobip Base URL" required>
                  <Input
                    value={form.infobipBaseUrl}
                    onChange={(e) =>
                      updateField("infobipBaseUrl", e.target.value)
                    }
                    placeholder="Enter Base URL"
                  />
                </Field>

                <Field label="Infobip API Key" required>
                  <Input
                    type="password"
                    value={form.infobipApiKey}
                    onChange={(e) =>
                      updateField("infobipApiKey", e.target.value)
                    }
                    placeholder="Enter API Key"
                  />
                </Field>

                <Field label="Sender ID" required className="md:col-span-2">
                  <Input
                    value={form.senderId}
                    onChange={(e) => updateField("senderId", e.target.value)}
                    placeholder="SOCITY"
                  />
                </Field>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
};

export default SmsApiGateways;