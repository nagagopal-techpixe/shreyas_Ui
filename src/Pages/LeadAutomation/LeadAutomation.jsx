import React, { useEffect, useState } from "react";
import { Play, Save, Bot } from "lucide-react";

import ChannelSelection from "./components/ChannelSelection";
import FollowUpWorkflow from "./components/FollowUpWorkflow";

import { colors, defaultChannelConfigs } from "./leadAutomationConfig";
import { getWhatsAppMetaTemplates } from "../../api/whatsAppGatewayApi";

import {
  getEmailLeadAutomationSetting,
  updateEmailLeadAutomationSetting,
  getWhatsAppLeadAutomationSetting,
  updateWhatsAppLeadAutomationSetting,
} from "../../api/leadAutomationApi";

const AUTOMATION_CHANNEL_STATUS_KEY = "soc_lead_automation_channel_status";

const defaultChannelStatus = {
  whatsapp: true,
  email: true,

  sms: false,
  "ai-call": false,
};

const getStoredChannelStatus = () => {
  try {
    const savedValue = localStorage.getItem(AUTOMATION_CHANNEL_STATUS_KEY);

    if (!savedValue) {
      return defaultChannelStatus;
    }

    return {
      ...defaultChannelStatus,
      ...JSON.parse(savedValue),
    };
  } catch (error) {
    console.error("Channel status load failed:", error);
    return defaultChannelStatus;
  }
};

const getWhatsAppTemplateHeaderFormat = (
  components = [],
) => {
  const headerComponent = Array.isArray(components)
    ? components.find(
        (component) =>
          String(component.type || "").toUpperCase() ===
          "HEADER",
      )
    : null;

  return String(
    headerComponent?.format || "TEXT",
  ).toUpperCase();
};

const formatUnitLabel = (unit = "hours") => {
  const cleanUnit = String(unit).toLowerCase();

  if (cleanUnit === "minutes") return "Minutes";
  if (cleanUnit === "days") return "Days";

  return "Hours";
};


const mapEmailSettingToConfig = (setting = {}) => {
  return {
    ...defaultChannelConfigs.email,
    numFollowUps: String(setting.numberOfFollowUps || ""),
    firstFollowUpValue: String(setting.firstFollowUpAfter?.value ?? 30),
    firstFollowUpUnit: formatUnitLabel(setting.firstFollowUpAfter?.unit),
    nextFollowUpGapValue: String(setting.gapAfterFirstFollowUp?.value || 24),
    nextFollowUpGapUnit: formatUnitLabel(setting.gapAfterFirstFollowUp?.unit),
    workingHoursStart: setting.workingHours?.start || "09:00",
    workingHoursEnd: setting.workingHours?.end || "19:00",
    workingHoursEnabled: setting.workingHours?.enabled !== false,
    steps: (setting.templates || []).map((template) => ({
      id: template.step,
      subject: template.subject || "",
      content: template.content || "",
      enabled: template.enabled !== false,
    })),
  };
};

const mapWhatsAppSettingToConfig = (setting = {}) => {
  return {
    ...defaultChannelConfigs.whatsapp,

    numFollowUps: String(setting.numberOfFollowUps || ""),

    firstFollowUpValue: String(setting.firstFollowUpAfter?.value ?? 30),

    firstFollowUpUnit: formatUnitLabel(setting.firstFollowUpAfter?.unit),

    nextFollowUpGapValue: String(setting.gapAfterFirstFollowUp?.value || 24),

    nextFollowUpGapUnit: formatUnitLabel(setting.gapAfterFirstFollowUp?.unit),

    workingHoursStart: setting.workingHours?.start || "09:00",

    workingHoursEnd: setting.workingHours?.end || "19:00",

    workingHoursEnabled: setting.workingHours?.enabled !== false,

    steps: (setting.templates || []).map((template) => ({
      id: template.step,

      templateKey: `${template.templateName || ""}::${
        template.templateLanguage || "en_US"
      }`,

      templateId: template.templateId || "",
      templateName: template.templateName || "",

      templateLanguage: template.templateLanguage || "en_US",

      templateCategory: template.templateCategory || "",

      templateStatus: template.templateStatus || "",

      templateComponents: template.templateComponents || [],

      content: template.content || "",

      parameterMappings: template.parameterMappings || [],
      headerMedia: template.headerMedia || null,

      enabled: template.enabled !== false,
    })),
  };
};

const LeadAutomation = () => {
  const [selectedChannel, setSelectedChannel] = useState("email");

  const [channelStatus, setChannelStatus] = useState(getStoredChannelStatus);

  const [channelConfigs, setChannelConfigs] = useState(defaultChannelConfigs);

  const [savingAutomation, setSavingAutomation] = useState(false);
  const [automationMessage, setAutomationMessage] = useState("");

  const [whatsappTemplates, setWhatsappTemplates] = useState([]);
  const [whatsappTemplatesLoading, setWhatsappTemplatesLoading] =
    useState(false);
  const [whatsappTemplatesError, setWhatsappTemplatesError] = useState("");

  useEffect(() => {
    localStorage.setItem(
      AUTOMATION_CHANNEL_STATUS_KEY,
      JSON.stringify(channelStatus),
    );
  }, [channelStatus]);

  useEffect(() => {
    const fetchEmailAutomation = async () => {
      try {
        const result = await getEmailLeadAutomationSetting();
        const setting = result.data;

        if (!setting) return;

        setChannelStatus((prev) => ({
          ...prev,
          email: Boolean(setting.isEnabled),
        }));

        setChannelConfigs((prev) => ({
          ...prev,
          email: mapEmailSettingToConfig(setting),
        }));
      } catch (error) {
        console.error("Fetch email automation failed:", error);
      }
    };

    fetchEmailAutomation();
  }, []);

  useEffect(() => {
    const fetchWhatsAppAutomation = async () => {
      try {
        const result = await getWhatsAppLeadAutomationSetting();

        const setting = result?.data;

        if (!setting) return;

        setChannelStatus((previous) => ({
          ...previous,
          whatsapp: Boolean(setting.isEnabled),
        }));

        setChannelConfigs((previous) => ({
          ...previous,
          whatsapp: mapWhatsAppSettingToConfig(setting),
        }));
      } catch (error) {
        console.error("Fetch WhatsApp automation failed:", error);
      }
    };

    fetchWhatsAppAutomation();
  }, []);

  useEffect(() => {
    const fetchWhatsappTemplates = async () => {
      if (selectedChannel !== "whatsapp") return;

      try {
        setWhatsappTemplatesLoading(true);
        setWhatsappTemplatesError("");

        const result = await getWhatsAppMetaTemplates({
          status: "APPROVED",
        });

        const templates = Array.isArray(result?.data?.templates)
          ? result.data.templates
          : Array.isArray(result?.templates)
            ? result.templates
            : [];

        setWhatsappTemplates(templates);
      } catch (error) {
        console.error("WhatsApp Meta templates fetch failed:", error);

        setWhatsappTemplates([]);

        setWhatsappTemplatesError(
          error?.response?.data?.message ||
            error?.message ||
            "Failed to load approved Meta WhatsApp templates.",
        );
      } finally {
        setWhatsappTemplatesLoading(false);
      }
    };

    fetchWhatsappTemplates();
  }, [selectedChannel]);

  const updateChannelConfig = (channelId, updater) => {
    setChannelConfigs((prev) => ({
      ...prev,
      [channelId]:
        typeof updater === "function" ? updater(prev[channelId]) : updater,
    }));
  };

  const buildEmailAutomationPayload = () => {
    const emailConfig = channelConfigs.email;
    const totalFollowUps = Number(emailConfig.numFollowUps) || 0;

    if (totalFollowUps < 1) {
      throw new Error("Please enter number of follow-ups.");
    }

    const firstFollowUpAfter = {
      value: Number(emailConfig.firstFollowUpValue) || 0,
      unit: String(emailConfig.firstFollowUpUnit || "Minutes").toLowerCase(),
    };

    return {
      isEnabled: Boolean(channelStatus.email),
      numberOfFollowUps: totalFollowUps,
      firstFollowUpAfter,
      gapAfterFirstFollowUp: {
        value: Number(emailConfig.nextFollowUpGapValue) || 24,
        unit: String(emailConfig.nextFollowUpGapUnit || "Hours").toLowerCase(),
      },
      workingHours: {
        enabled: Boolean(emailConfig.workingHoursEnabled),
        start: emailConfig.workingHoursStart || "09:00",
        end: emailConfig.workingHoursEnd || "19:00",
      },
      templates: emailConfig.steps
        .slice(0, totalFollowUps)
        .map((step, index) => ({
          step: index + 1,
          subject:
            step.subject || `Email Follow-Up #${index + 1} - Shreyas One City`,
          content:
            step.content ||
            "Dear {{CustomerName}},\n\nThank you for showing interest in {{ProjectName}}.\n\nRegards,\nShreyas One City Team",
          enabled: step.enabled !== false,
        })),
    };
  };

  const buildWhatsAppAutomationPayload = () => {
    const whatsappConfig = channelConfigs.whatsapp;

    const totalFollowUps = Number(whatsappConfig.numFollowUps) || 0;

    if (totalFollowUps < 1) {
      throw new Error("Please enter number of WhatsApp follow-ups.");
    }

    const templates = whatsappConfig.steps
      .slice(0, totalFollowUps)
      .map((step, index) => {
        if (!step.templateName) {
          throw new Error(
            `Please select a Meta template for WhatsApp Follow-Up #${
              index + 1
            }.`,
          );
        }
        const headerFormat = getWhatsAppTemplateHeaderFormat(
  step.templateComponents,
);

if (
  ["IMAGE", "VIDEO", "DOCUMENT"].includes(headerFormat)
) {
  const uploadedMediaExists = Boolean(
    step.headerMedia?.relativePath ||
      step.headerMedia?.url,
  );

  if (!uploadedMediaExists) {
    throw new Error(
      `Please upload ${headerFormat} media for WhatsApp Follow-Up #${
        index + 1
      }.`,
    );
  }

  if (
    String(step.headerMedia?.format || "").toUpperCase() !==
    headerFormat
  ) {
    throw new Error(
      `WhatsApp Follow-Up #${
        index + 1
      } requires ${headerFormat} media.`,
    );
  }
}

        return {
          step: index + 1,

          templateId: step.templateId || "",

          templateName: step.templateName,

          templateLanguage: step.templateLanguage || "en_US",

          templateCategory: step.templateCategory || "",

          templateStatus: step.templateStatus || "",

          templateComponents: step.templateComponents || [],

          content: step.content || "",

          parameterMappings: step.parameterMappings || [],
          headerMedia: step.headerMedia || null,

          enabled: step.enabled !== false,
        };
      });

    return {
      isEnabled: Boolean(channelStatus.whatsapp),

      numberOfFollowUps: totalFollowUps,

      firstFollowUpAfter: {
        value: Number(whatsappConfig.firstFollowUpValue) || 0,

        unit: String(
          whatsappConfig.firstFollowUpUnit || "Minutes",
        ).toLowerCase(),
      },

      gapAfterFirstFollowUp: {
        value: Number(whatsappConfig.nextFollowUpGapValue) || 24,

        unit: String(
          whatsappConfig.nextFollowUpGapUnit || "Hours",
        ).toLowerCase(),
      },

      workingHours: {
        enabled: Boolean(whatsappConfig.workingHoursEnabled),

        start: whatsappConfig.workingHoursStart || "09:00",

        end: whatsappConfig.workingHoursEnd || "19:00",
      },

      templates,
    };
  };

  const handleSaveAutomation = async () => {
    try {
      setSavingAutomation(true);
      setAutomationMessage("");

      if (selectedChannel === "email") {
        const payload = buildEmailAutomationPayload();

        await updateEmailLeadAutomationSetting(payload);

        setAutomationMessage("Email automation saved successfully.");

        return;
      }

      if (selectedChannel === "whatsapp") {
        const payload = buildWhatsAppAutomationPayload();

        await updateWhatsAppLeadAutomationSetting(payload);

        setAutomationMessage("WhatsApp automation saved successfully.");

        return;
      }

      setAutomationMessage(
        `${selectedChannel} automation backend is not connected yet.`,
      );
    } catch (error) {
      console.error("Save automation failed:", error);

      setAutomationMessage(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to save automation.",
      );
    } finally {
      setSavingAutomation(false);
    }
  };

  return (
    <div className="p-6">
      <div
        className="rounded-[24px] p-8 text-white shadow-lg mb-8"
        style={{ backgroundColor: colors.navy }}
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div>
            <div style={{ color: colors.gold }}>
              <span className="text-xs font-bold tracking-widest uppercase">
                SHREYAS ONE CITY
              </span>
            </div>

            <h1 className="text-3xl font-bold mt-2 mb-3">Lead Automation</h1>

            <p className="text-gray-300 max-w-2xl text-sm leading-relaxed">
              Automate lead nurturing using WhatsApp, Email, SMS and AI Calling
              Agent. Build intelligent workflows to increase conversion rates.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-white/10 border border-white/20 rounded-xl">
              <Play size={16} />
              Preview Flow
            </button>

            <button
              type="button"
              onClick={handleSaveAutomation}
              disabled={savingAutomation}
              className="flex items-center gap-2 px-5 py-2.5 text-sm font-bold rounded-xl disabled:opacity-60 disabled:cursor-not-allowed"
              style={{ backgroundColor: colors.gold, color: colors.navy }}
            >
              <Save size={16} />
              {savingAutomation ? "Saving..." : "Save Automation"}
            </button>
          </div>
        </div>
      </div>

      {automationMessage && (
        <div
          className={`mb-6 rounded-2xl border px-5 py-4 text-sm font-bold ${
            automationMessage.toLowerCase().includes("success")
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {automationMessage}
        </div>
      )}

      <h2 className="text-lg font-bold text-gray-900 mb-4">
        Automation Channels
      </h2>

      <ChannelSelection
        selectedChannel={selectedChannel}
        setSelectedChannel={setSelectedChannel}
        channelStatus={channelStatus}
        setChannelStatus={setChannelStatus}
      />

      {selectedChannel === "whatsapp" ||
      selectedChannel === "email" ||
      selectedChannel === "sms" ? (
        <FollowUpWorkflow
          channel={selectedChannel}
          config={channelConfigs[selectedChannel]}
          setConfig={(updater) => updateChannelConfig(selectedChannel, updater)}
          onSaveAutomation={handleSaveAutomation}
          savingAutomation={savingAutomation}
          whatsappTemplates={whatsappTemplates}
          whatsappTemplatesLoading={whatsappTemplatesLoading}
          whatsappTemplatesError={whatsappTemplatesError}
        />
      ) : (
        <div className="bg-white rounded-[24px] shadow-sm border border-gray-100 p-12 text-center">
          <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
            <Bot size={32} />
          </div>

          <h3 className="text-xl font-bold text-gray-900 mb-2">
            AI Calling Agent Workflow
          </h3>

          <p className="text-gray-500">
            Move your existing AI Call component into a separate file next:
            components/AICallWorkflow.jsx
          </p>
        </div>
      )}
    </div>
  );
};

export default LeadAutomation;
