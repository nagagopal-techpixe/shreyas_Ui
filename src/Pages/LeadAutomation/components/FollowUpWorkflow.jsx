import React, { useEffect, useState } from "react";
import { ChevronDown, ChevronUp, MessageSquare, Save } from "lucide-react";
import WhatsAppHeaderMediaUploader from "./WhatsAppHeaderMediaUploader";
import {
  colors,
  workflowContent,
  emailTemplatePresets,
} from "../leadAutomationConfig";

const WHATSAPP_PARAMETER_SOURCES = [
  { label: "Customer Name", value: "customerName" },
  { label: "Phone Number", value: "phone" },
  { label: "Email", value: "email" },
  { label: "Custom Value", value: "custom" },
];

const extractTemplateVariables = (text = "") => {
  return [...String(text || "").matchAll(/{{\s*([^{}]+?)\s*}}/g)]
    .map((match) => String(match[1] || "").trim())
    .filter(Boolean);
};

const generateParameterMappingsFromTemplate = (template = {}) => {
  const components = Array.isArray(template.components)
    ? template.components
    : [];

  const mappings = [];

  const headerComponent = components.find(
    (component) => String(component.type || "").toUpperCase() === "HEADER",
  );

  if (
    headerComponent &&
    String(headerComponent.format || "TEXT").toUpperCase() === "TEXT"
  ) {
    extractTemplateVariables(headerComponent.text || "").forEach(
      (parameter, index) => {
        mappings.push({
          component: "HEADER",
          parameter,
          source: index === 0 ? "customerName" : "custom",
          customValue: "",
        });
      },
    );
  }

  const bodyComponent = components.find(
    (component) => String(component.type || "").toUpperCase() === "BODY",
  );

  extractTemplateVariables(bodyComponent?.text || "").forEach(
    (parameter, index) => {
      mappings.push({
        component: "BODY",
        parameter,
        source: index === 0 ? "customerName" : "custom",
        customValue: "",
      });
    },
  );

  return mappings;
};

const getHeaderMediaFromTemplate = (template = {}) => {
  const components = Array.isArray(template.components)
    ? template.components
    : [];

  const headerComponent = components.find(
    (component) => String(component.type || "").toUpperCase() === "HEADER",
  );

  const format = String(headerComponent?.format || "").toUpperCase();

  if (!["IMAGE", "VIDEO", "DOCUMENT"].includes(format)) {
    return null;
  }

  return {
    format,
    url: "",
    filename: "",
    originalName: "",
    storedName: "",
    mimeType: "",
    size: 0,
    relativePath: "",
  };
};
const Plus = ({ size = 16 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

const WHATSAPP_PREVIEW_VALUES = {
  customerName: "Kota Venkatesh",
  phone: "9100211183",
  email: "kotavenkatesh2618@gmail.com",
  projectName: "Shreyas One City",
  plotNo: "Plot-1",
  plotSize: "319.85 Sq.Yds",
  salesExecutive: "Sales Executive",
};

const escapeRegExp = (value = "") => {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const getWhatsAppPreviewValue = (mapping = {}) => {
  if (mapping.source === "custom") {
    return (
      String(mapping.customValue || "").trim() ||
      `[Enter value for {{${mapping.parameter}}}]`
    );
  }

  return WHATSAPP_PREVIEW_VALUES[mapping.source] || `{{${mapping.parameter}}}`;
};

const applyWhatsAppPreviewMappings = (content = "", parameterMappings = []) => {
  let previewContent = String(content || "");

  const bodyMappings = Array.isArray(parameterMappings)
    ? parameterMappings.filter(
        (mapping) =>
          String(mapping.component || "BODY").toUpperCase() === "BODY",
      )
    : [];

  bodyMappings.forEach((mapping) => {
    const parameter = String(mapping.parameter || "").trim();

    if (!parameter) return;

    const replacementValue = getWhatsAppPreviewValue(mapping);

    const parameterRegex = new RegExp(
      `{{\\s*${escapeRegExp(parameter)}\\s*}}`,
      "g",
    );

    previewContent = previewContent.replace(parameterRegex, replacementValue);
  });

  return previewContent;
};

const LivePreview = ({ channel, stepData, content }) => {
  const rawMessage =
    channel === "whatsapp"
      ? stepData.content || ""
      : stepData.content || content.defaultContent;

  const message =
    channel === "whatsapp"
      ? applyWhatsAppPreviewMappings(
          rawMessage,
          stepData.parameterMappings || [],
        )
      : rawMessage;

  if (channel === "email") {
    return (
      <div className="bg-white rounded-2xl p-4 border border-gray-200 h-[320px] relative overflow-hidden flex flex-col justify-end">
        <div className="absolute top-0 left-0 w-full bg-[#0E2347] text-white p-3 flex items-center gap-3 rounded-t-xl">
          <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-xs font-bold text-[#0E2347]">
            OC
          </div>
          <div>
            <p className="text-sm font-medium leading-none">Shreyas One City</p>
            <p className="text-[10px] text-white/80 mt-1">
              noreply@shreyasonecity.com
            </p>
          </div>
        </div>

        <div className="bg-gray-50 p-3 rounded-lg rounded-tl-none shadow-sm text-sm text-gray-800 max-w-[90%] border border-gray-200">
          <p className="font-semibold text-xs text-gray-500">
            Subject: {stepData.subject || content.defaultSubject}
          </p>

          <p className="mt-2 whitespace-pre-line">{message}</p>

          <span className="text-[10px] text-gray-400 block text-right mt-1">
            10:42 AM
          </span>
        </div>
      </div>
    );
  }

  if (channel === "sms") {
    return (
      <div className="bg-[#F2F2F7] rounded-2xl p-4 border border-gray-200 h-[320px] relative overflow-hidden flex flex-col justify-end">
        <div className="absolute top-0 left-0 w-full bg-[#1C1C1E] text-white p-3 flex items-center gap-3 rounded-t-xl">
          <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-xs font-bold text-[#1C1C1E]">
            OC
          </div>
          <div>
            <p className="text-sm font-medium leading-none">Shreyas One City</p>
            <p className="text-[10px] text-white/80 mt-1">SMS Message</p>
          </div>
        </div>

        <div className="bg-[#E5E5EA] p-3 rounded-lg rounded-tl-none shadow-sm text-sm text-gray-800 max-w-[90%]">
          <p className="whitespace-pre-line">{message}</p>
          <span className="text-[10px] text-gray-400 block text-right mt-1">
            10:42 AM
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#EFEAE2] rounded-2xl p-4 border border-gray-200 h-[320px] relative overflow-hidden flex flex-col justify-end">
      <div className="absolute top-0 left-0 w-full bg-[#075E54] text-white p-3 flex items-center gap-3 rounded-t-xl">
        <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-xs font-bold text-[#075E54]">
          OC
        </div>
        <div>
          <p className="text-sm font-medium leading-none">Shreyas One City</p>
          <p className="text-[10px] text-white/80 mt-1">Verified Business</p>
        </div>
      </div>

      <div className="bg-white p-3 rounded-lg rounded-tl-none shadow-sm text-sm text-gray-800 max-w-[90%]">
        {message ? (
          <p className="whitespace-pre-line">{message}</p>
        ) : (
          <p className="text-sm italic text-gray-400">
            Select an approved Meta template to preview the message.
          </p>
        )}{" "}
        <span className="text-[10px] text-gray-400 block text-right mt-1">
          10:42 AM
        </span>
      </div>

      {stepData.buttons?.length > 0 && (
        <div className="mt-2 w-[90%] space-y-1">
          {stepData.buttons.map((btn) => (
            <div
              key={btn}
              className="bg-white text-center py-2 rounded-lg text-[#00a884] text-sm font-medium flex items-center justify-center gap-2"
            >
              <MessageSquare size={14} />
              {btn}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const WorkflowStep = ({
  channel,
  step,
  expanded,
  onToggle,
  config,
  setConfig,

  whatsappTemplates = [],
  whatsappTemplatesLoading = false,
  whatsappTemplatesError = "",
}) => {
  const content = workflowContent[channel];
  const stepData = config.steps?.[step - 1] || {};

  const updateStepField = (field, value) => {
    setConfig((prev) => ({
      ...prev,
      steps: prev.steps.map((item, index) =>
        index === step - 1 ? { ...item, [field]: value } : item,
      ),
    }));
  };

  const getWhatsAppTemplateKey = (template = {}) => {
    return `${template.name || ""}::${template.language || "en_US"}`;
  };

  const selectWhatsAppTemplate = (templateKey) => {
    const selectedTemplate = whatsappTemplates.find(
      (template) => getWhatsAppTemplateKey(template) === templateKey,
    );

    if (!selectedTemplate) {
      setConfig((previous) => ({
        ...previous,

        steps: previous.steps.map((item, index) =>
          index === step - 1
            ? {
                ...item,
                templateKey: "",
                templateId: "",
                templateName: "",
                templateLanguage: "",
                templateCategory: "",
                templateStatus: "",
                templateComponents: [],
                content: "",

                parameterMappings: [],
                headerMedia: null,

                media: [],
                buttons: [],
              }
            : item,
        ),
      }));

      return;
    }

    setConfig((previous) => ({
      ...previous,

      steps: previous.steps.map((item, index) =>
        index === step - 1
          ? {
              ...item,

              templateKey,

              templateId: selectedTemplate.id || "",

              templateName: selectedTemplate.name || "",

              templateLanguage: selectedTemplate.language || "en_US",

              templateCategory: selectedTemplate.category || "",

              templateStatus: selectedTemplate.status || "",

              templateComponents: selectedTemplate.components || [],

              content: selectedTemplate.bodyText || item.content || "",
              parameterMappings:
                generateParameterMappingsFromTemplate(selectedTemplate),
              headerMedia: getHeaderMediaFromTemplate(selectedTemplate),
            }
          : item,
      ),
    }));
  };

  const toggleArrayValue = (field, value, checked) => {
    const oldValues = stepData[field] || [];

    const newValues = checked
      ? [...oldValues, value]
      : oldValues.filter((item) => item !== value);

    updateStepField(field, newValues);
  };

  const updateParameterMapping = (mappingIndex, field, value) => {
    setConfig((previous) => ({
      ...previous,

      steps: previous.steps.map((item, index) => {
        if (index !== step - 1) {
          return item;
        }

        const currentMappings = Array.isArray(item.parameterMappings)
          ? item.parameterMappings
          : [];

        return {
          ...item,

          parameterMappings: currentMappings.map((mapping, indexValue) =>
            indexValue === mappingIndex
              ? {
                  ...mapping,
                  [field]: value,

                  ...(field === "source" && value !== "custom"
                    ? {
                        customValue: "",
                      }
                    : {}),
                }
              : mapping,
          ),
        };
      }),
    }));
  };

  return (
    <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden mb-4">
      <button
        type="button"
        className="w-full p-5 flex items-center justify-between text-left hover:bg-gray-50"
        onClick={onToggle}
      >
        <div className="flex items-center gap-4">
          <div
            className="w-10 h-10 rounded-xl text-white flex items-center justify-center font-bold text-sm"
            style={{ backgroundColor: colors.navy }}
          >
            {String(step).padStart(2, "0")}
          </div>

          <div>
            <h4 className="font-bold text-gray-900">
              {content.stepTitle} #{step}
            </h4>

            {channel === "whatsapp" && stepData.templateName && (
              <p className="mt-1 text-xs font-semibold text-emerald-700">
                {stepData.templateName} · {stepData.templateLanguage || "en_US"}
              </p>
            )}
          </div>
        </div>

        {expanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
      </button>

      {expanded && (
        <div className="p-5 pt-0 border-t border-gray-50">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-5">
            <div className="lg:col-span-2 space-y-5">
              {content.fields.map((field) => {
                if (field.type === "select") {
                  const isWhatsAppTemplateField =
                    channel === "whatsapp" && field.key === "template";

                  if (isWhatsAppTemplateField) {
                    return (
                      <div key={field.key}>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                          {field.label}
                        </label>

                        <select
                          className="w-full rounded-xl border border-gray-200 bg-gray-50 p-3 text-sm text-gray-900 outline-none disabled:cursor-not-allowed disabled:opacity-60"
                          value={stepData.templateKey || ""}
                          disabled={whatsappTemplatesLoading}
                          onChange={(event) =>
                            selectWhatsAppTemplate(event.target.value)
                          }
                        >
                          <option value="">
                            {whatsappTemplatesLoading
                              ? "Loading approved Meta templates..."
                              : whatsappTemplates.length === 0
                                ? "No approved Meta templates found"
                                : "Choose approved Meta template"}
                          </option>

                          {whatsappTemplates.map((template) => (
                            <option
                              key={`${template.id}-${template.language}`}
                              value={getWhatsAppTemplateKey(template)}
                            >
                              {template.name} · {template.language} ·{" "}
                              {template.category}
                            </option>
                          ))}
                        </select>

                        {whatsappTemplatesError && (
                          <p className="mt-2 rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-600">
                            {whatsappTemplatesError}
                          </p>
                        )}

                        {!whatsappTemplatesLoading &&
                          !whatsappTemplatesError &&
                          whatsappTemplates.length > 0 && (
                            <p className="mt-2 text-xs text-emerald-700">
                              {whatsappTemplates.length} approved Meta template
                              {whatsappTemplates.length === 1 ? "" : "s"}{" "}
                              loaded.
                            </p>
                          )}
                      </div>
                    );
                  }

                  return (
                    <div key={field.key}>
                      <label className="mb-2 block text-sm font-medium text-gray-700">
                        {field.label}
                      </label>

                      <select
                        className="w-full rounded-xl border border-gray-200 bg-gray-50 p-3 text-sm text-gray-900 outline-none"
                        value={stepData[field.key] || ""}
                        onChange={(event) => {
                          const selectedValue = event.target.value;

                          if (
                            channel === "email" &&
                            field.key === "templateId" &&
                            selectedValue !== "Custom Template"
                          ) {
                            const selectedTemplate =
                              emailTemplatePresets[selectedValue];

                            setConfig((previous) => ({
                              ...previous,

                              steps: previous.steps.map((item, index) =>
                                index === step - 1
                                  ? {
                                      ...item,

                                      templateId: selectedValue,

                                      subject:
                                        selectedTemplate?.subject ||
                                        item.subject,

                                      content:
                                        selectedTemplate?.content ||
                                        item.content,
                                    }
                                  : item,
                              ),
                            }));

                            return;
                          }

                          updateStepField(field.key, selectedValue);
                        }}
                      >
                        <option value="">{field.placeholder}</option>

                        {(field.options || []).map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                }

                if (field.type === "input") {
                  return (
                    <div key={field.key}>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {field.label}
                      </label>

                      <input
                        type="text"
                        className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl p-3 outline-none"
                        placeholder={field.placeholder}
                        value={stepData[field.key] || ""}
                        onChange={(e) =>
                          updateStepField(field.key, e.target.value)
                        }
                      />
                    </div>
                  );
                }

                if (field.type === "textarea") {
                  const isWhatsAppContent =
                    channel === "whatsapp" && field.key === "content";

                  const parameterMappings = Array.isArray(
                    stepData.parameterMappings,
                  )
                    ? stepData.parameterMappings
                    : [];

                  return (
                    <div key={field.key}>
                      <label className="mb-2 block text-sm font-medium text-gray-700">
                        {field.label}
                      </label>

                      <textarea
                        rows="7"
                        readOnly={isWhatsAppContent}
                        className={`block w-full resize-none rounded-xl border border-gray-200 p-3 text-sm text-gray-900 outline-none ${
                          isWhatsAppContent
                            ? "cursor-not-allowed bg-slate-100"
                            : "bg-gray-50"
                        }`}
                        placeholder={field.placeholder}
                        value={stepData[field.key] || ""}
                        onChange={(event) =>
                          updateStepField(field.key, event.target.value)
                        }
                      />

                      {/* WhatsApp template parameter mapping */}
                      {isWhatsAppContent && stepData.templateName && (
                        <div className="mt-5 rounded-2xl border border-[#E7E2D8] bg-[#FBF8F2] p-5">
                          <h5 className="text-base font-black text-[#0C1B3A]">
                            Template Parameters
                          </h5>

                          <p className="mt-1 text-xs font-semibold text-slate-500">
                            Select which lead value should replace each Meta
                            template variable.
                          </p>

                          {parameterMappings.length > 0 ? (
                            <div className="mt-4 space-y-4">
                              {parameterMappings.map(
                                (mapping, mappingIndex) => (
                                  <div
                                    key={`${mapping.component}-${mapping.parameter}-${mappingIndex}`}
                                    className="grid gap-4 rounded-2xl border border-slate-100 bg-white p-4 md:grid-cols-[160px_240px_1fr]"
                                  >
                                    {/* Parameter */}
                                    <div>
                                      <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                                        Variable
                                      </p>

                                      <div className="mt-2 inline-flex rounded-lg bg-[#0C1B3A] px-3 py-2 text-sm font-bold text-white">
                                        {mapping.component} {"{{"}
                                        {mapping.parameter}
                                        {"}}"}
                                      </div>
                                    </div>

                                    {/* Source dropdown */}
                                    <div>
                                      <label className="mb-2 block text-xs font-bold text-slate-600">
                                        Value From
                                      </label>

                                      <select
                                        value={mapping.source || "custom"}
                                        onChange={(event) =>
                                          updateParameterMapping(
                                            mappingIndex,
                                            "source",
                                            event.target.value,
                                          )
                                        }
                                        className="w-full rounded-xl border border-gray-200 bg-gray-50 p-3 text-sm text-gray-900 outline-none focus:border-[#C89B3C]"
                                      >
                                        {WHATSAPP_PARAMETER_SOURCES.map(
                                          (source) => (
                                            <option
                                              key={source.value}
                                              value={source.value}
                                            >
                                              {source.label}
                                            </option>
                                          ),
                                        )}
                                      </select>
                                    </div>

                                    {/* Custom value */}
                                    <div>
                                      <label className="mb-2 block text-xs font-bold text-slate-600">
                                        Custom Value
                                      </label>

                                      <input
                                        type="text"
                                        value={mapping.customValue || ""}
                                        disabled={mapping.source !== "custom"}
                                        onChange={(event) =>
                                          updateParameterMapping(
                                            mappingIndex,
                                            "customValue",
                                            event.target.value,
                                          )
                                        }
                                        placeholder={
                                          mapping.source === "custom"
                                            ? `Enter value for {{${mapping.parameter}}}`
                                            : "Value comes automatically from lead"
                                        }
                                        className="w-full rounded-xl border border-gray-200 bg-gray-50 p-3 text-sm text-gray-900 outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
                                      />
                                    </div>
                                  </div>
                                ),
                              )}
                            </div>
                          ) : (
                            <div className="mt-4 rounded-xl border border-slate-100 bg-white p-4 text-sm font-medium text-slate-500">
                              This template does not contain dynamic text
                              parameters.
                            </div>
                          )}
                        </div>
                      )}

                      {/* WhatsApp IMAGE / VIDEO / DOCUMENT upload */}
                      {isWhatsAppContent && stepData.headerMedia && (
                        <WhatsAppHeaderMediaUploader
                          step={step}
                          headerMedia={stepData.headerMedia}
                          onChange={(updatedMedia) =>
                            updateStepField("headerMedia", updatedMedia)
                          }
                        />
                      )}
                    </div>
                  );
                }

                if (field.type === "checkbox") {
                  return (
                    <div key={field.key}>
                      <label className="block text-sm font-medium text-gray-700 mb-3">
                        {field.label}
                      </label>

                      <div className="flex flex-wrap gap-4">
                        {field.options.map((item) => {
                          const Icon = item.icon;
                          const checked =
                            stepData[field.key]?.includes(item.value) || false;

                          return (
                            <label
                              key={item.value}
                              className="flex items-center gap-2 cursor-pointer bg-gray-50 px-3 py-2 rounded-lg border border-gray-200"
                            >
                              <input
                                type="checkbox"
                                className="w-4 h-4"
                                checked={checked}
                                onChange={(e) =>
                                  toggleArrayValue(
                                    field.key,
                                    item.value,
                                    e.target.checked,
                                  )
                                }
                              />

                              <Icon size={16} className="text-gray-500" />

                              <span className="text-sm text-gray-700">
                                {item.label}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  );
                }

                if (field.type === "buttons") {
                  return (
                    <div key={field.key}>
                      <label className="block text-sm font-medium text-gray-700 mb-3">
                        {field.label}
                      </label>

                      <div className="flex flex-wrap gap-3">
                        {field.options.map((button) => {
                          const checked =
                            stepData[field.key]?.includes(button) || false;

                          return (
                            <label
                              key={button}
                              className="flex items-center gap-2 cursor-pointer px-4 py-2 text-sm font-medium bg-white border border-gray-300 rounded-lg"
                            >
                              <input
                                type="checkbox"
                                className="w-4 h-4"
                                checked={checked}
                                onChange={(e) =>
                                  toggleArrayValue(
                                    field.key,
                                    button,
                                    e.target.checked,
                                  )
                                }
                              />

                              <Plus size={16} />
                              {button}
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  );
                }

                return null;
              })}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Live Preview
              </label>

              <LivePreview
                channel={channel}
                stepData={stepData}
                content={content}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const FollowUpWorkflow = ({
  channel,
  config,
  setConfig,
  onSaveAutomation,
  savingAutomation,

  whatsappTemplates = [],
  whatsappTemplatesLoading = false,
  whatsappTemplatesError = "",
}) => {
  const [expandedSteps, setExpandedSteps] = useState([1]);
  const content = workflowContent[channel];

  useEffect(() => {
    const total = Number(config.numFollowUps) || 0;
    const currentSteps = config.steps || [];

    if (currentSteps.length !== total) {
      const newSteps = Array.from({ length: total }, (_, index) => {
        const oldStep = currentSteps[index] || {};

        const isWhatsApp = channel === "whatsapp";

        return {
          ...oldStep,
          id: index + 1,

          content: isWhatsApp
            ? oldStep.templateName
              ? oldStep.content || ""
              : ""
            : oldStep.content || content.defaultContent,

          subject: isWhatsApp
            ? ""
            : oldStep.subject ||
              content.defaultSubject ||
              `${content.stepTitle} #${index + 1}`,
        };
      });

      setConfig((prev) => ({
        ...prev,
        steps: newSteps,
      }));
    }
  }, [config.numFollowUps, channel]);

  const updateMainField = (field, value) => {
    setConfig((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const toggleStep = (step) => {
    setExpandedSteps((prev) =>
      prev.includes(step)
        ? prev.filter((item) => item !== step)
        : [...prev, step],
    );
  };

  const handleSave = () => {
    if (onSaveAutomation) {
      onSaveAutomation();
    }
  };

  return (
    <div className="bg-white rounded-[24px] shadow-sm border border-gray-100 p-8 mb-8">
      <div className="mb-8 border-b border-gray-100 pb-6">
        <h2 className="text-2xl font-bold" style={{ color: colors.navy }}>
          {content.title}
        </h2>

        <p className="text-gray-500 mt-1">{content.description}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-4 p-5 bg-gray-50 rounded-2xl border border-gray-100">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Number of Follow-Ups
          </label>

          <input
            type="number"
            min="1"
            className="w-full bg-white border border-gray-200 text-gray-900 text-sm rounded-xl p-3 outline-none shadow-sm"
            value={config.numFollowUps}
            onChange={(e) => updateMainField("numFollowUps", e.target.value)}
            placeholder="Enter number"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            First Follow-Up After
          </label>

          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              min="0"
              className="w-full bg-white border border-gray-200 text-gray-900 text-sm rounded-xl p-3 outline-none shadow-sm"
              value={config.firstFollowUpValue}
              onChange={(e) =>
                updateMainField("firstFollowUpValue", e.target.value)
              }
              placeholder="0 = Immediately"
            />

            <select
              className="w-full bg-white border border-gray-200 text-gray-900 text-sm rounded-xl p-3 outline-none shadow-sm"
              value={config.firstFollowUpUnit}
              onChange={(e) =>
                updateMainField("firstFollowUpUnit", e.target.value)
              }
            >
              <option>Minutes</option>
              <option>Hours</option>
              <option>Days</option>
            </select>
          </div>

          <p className="mt-2 text-xs text-gray-500">
            Enter 0 Minutes to send immediately after lead registration.
          </p>
        </div>{" "}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Working Hours Constraint
          </label>

          <div className="flex items-center gap-2">
            <input
              type="time"
              className="w-full bg-white border border-gray-200 text-gray-900 text-sm rounded-xl p-3 outline-none shadow-sm"
              value={config.workingHoursStart}
              onChange={(e) =>
                updateMainField("workingHoursStart", e.target.value)
              }
            />

            <span className="text-gray-500">to</span>

            <input
              type="time"
              className="w-full bg-white border border-gray-200 text-gray-900 text-sm rounded-xl p-3 outline-none shadow-sm"
              value={config.workingHoursEnd}
              onChange={(e) =>
                updateMainField("workingHoursEnd", e.target.value)
              }
            />
          </div>

          <label className="mt-3 flex items-center text-sm text-gray-600">
            <input
              type="checkbox"
              className="w-4 h-4 mr-2"
              checked={config.workingHoursEnabled}
              onChange={(e) =>
                updateMainField("workingHoursEnabled", e.target.checked)
              }
            />
            {content.sendText}
          </label>
        </div>
      </div>

      {Number(config.numFollowUps) > 1 && (
        <div className="mb-8 p-5 bg-gray-50 rounded-2xl border border-gray-100">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Gap After 1st Follow-Up
          </label>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-xl">
            <input
              type="number"
              min="1"
              className="w-full bg-white border border-gray-200 text-gray-900 text-sm rounded-xl p-3 outline-none shadow-sm"
              value={config.nextFollowUpGapValue}
              onChange={(e) =>
                updateMainField("nextFollowUpGapValue", e.target.value)
              }
              placeholder="Example: 24"
            />

            <select
              className="w-full bg-white border border-gray-200 text-gray-900 text-sm rounded-xl p-3 outline-none shadow-sm"
              value={config.nextFollowUpGapUnit}
              onChange={(e) =>
                updateMainField("nextFollowUpGapUnit", e.target.value)
              }
            >
              <option>Minutes</option>
              <option>Hours</option>
              <option>Days</option>
            </select>
          </div>

          <p className="text-xs text-gray-500 mt-2">
            This same gap will apply for Follow-Up #2 and all next follow-ups.
            Example: 24 Hours means 2nd, 3rd, 4th follow-ups will be sent after
            24 hours each.
          </p>
        </div>
      )}

      <div className="space-y-4 mb-10">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          Message Sequence
        </h3>

        {Array.from({ length: Number(config.numFollowUps) || 0 }).map(
          (_, index) => (
            <WorkflowStep
              key={index}
              channel={channel}
              step={index + 1}
              expanded={expandedSteps.includes(index + 1)}
              onToggle={() => toggleStep(index + 1)}
              config={config}
              setConfig={setConfig}
              whatsappTemplates={whatsappTemplates}
              whatsappTemplatesLoading={whatsappTemplatesLoading}
              whatsappTemplatesError={whatsappTemplatesError}
            />
          ),
        )}
      </div>

      <div className="flex justify-end gap-4 border-t border-gray-200 pt-6">
        <button className="px-6 py-3 text-sm font-semibold text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50">
          Cancel
        </button>

        <button
          type="button"
          onClick={handleSave}
          disabled={savingAutomation}
          className="px-8 py-3 text-sm font-bold rounded-xl shadow-md flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
          style={{ backgroundColor: colors.gold, color: colors.navy }}
        >
          <Save size={16} />
          {savingAutomation ? "Saving..." : "Save Automation Rules"}
        </button>
      </div>
    </div>
  );
};

export default FollowUpWorkflow;
