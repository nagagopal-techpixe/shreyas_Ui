import {
  Mail,
  MessageSquare,
  MessageCircle,
  Bot,
  Image as ImageIcon,
  FileText,
  Video,
  MapPin,
} from "lucide-react";

export const colors = {
  navy: "#0E2347",
  gold: "#D4A63A",
  lightGold: "rgba(212, 166, 58, 0.1)",
};

export const channels = [
  {
    id: "whatsapp",
    name: "WhatsApp",
    icon: MessageCircle,
    desc: "Send automated WhatsApp follow-up messages.",
  },
  {
    id: "email",
    name: "Email",
    icon: Mail,
    desc: "Automated email campaigns for every lead.",
  },
  {
    id: "sms",
    name: "SMS",
    icon: MessageSquare,
    desc: "Send SMS reminders and offers.",
  },
  {
    id: "ai-call",
    name: "AI Calling Agent",
    icon: Bot,
    desc: "AI automatically calls the lead using voice bot.",
  },
];

export const workflowContent = {
  whatsapp: {
    title: "WhatsApp Follow-Up Workflow",
    description:
      "Configure multiple automated WhatsApp follow-ups based on timing and conditions.",
    stepTitle: "WhatsApp Follow-Up",
    sendText: "Only send during working hours",
    defaultContent: `Hi {{CustomerName}},

Thank you for showing interest in {{ProjectName}}. We have received your inquiry.
Our Sales Executive, {{SalesExecutive}}, will get in touch with you shortly.
Regards,
Shreyas One City`,
    fields: [
      {
        type: "select",
        key: "template",
        label: "Approved Meta Template",
        placeholder: "Choose approved Meta template",
        options: [],
      },
      {
        type: "textarea",
        key: "content",
        label: "Meta Template Content",
        placeholder: "Select an approved Meta template",
      },
    ],
  },

  email: {
    title: "Email Follow-Up Workflow",
    description:
      "Configure multiple automated email follow-ups based on timing and conditions.",
    stepTitle: "Email Follow-Up",
    sendText: "Only send during working hours",
    defaultSubject: "Follow-Up - Shreyas One City",
    defaultContent: `Dear {{CustomerName}},

Thank you for showing interest in {{ProjectName}}.

We have received your inquiry and our team will contact you shortly with complete project details.

Regards,
Shreyas One City Team`,
    fields: [
      // {
      //   type: "select",
      //   key: "templateId",
      //   label: "Choose Email Template",
      //   placeholder: "Select email template",
      //   options: [
      //     "Welcome Message",
      //     "Project Introduction",
      //     "Site Visit Invitation",
      //     "Price Details",
      //     "Loan Assistance",
      //     "Final Reminder",
      //     "Custom Template",
      //   ],
      // },
      {
        type: "input",
        key: "subject",
        label: "Email Subject",
        placeholder: "Enter email subject",
      },
      {
        type: "textarea",
        key: "content",
        label: "Email Content",
        placeholder: "Enter email content...",
      },
      // {
      //   type: "checkbox",
      //   key: "files",
      //   label: "Attach Files",
      //   options: [
      //     { label: "PDF Brochure", value: "pdf", icon: FileText },
      //     { label: "Image", value: "image", icon: ImageIcon },
      //     { label: "Video", value: "video", icon: Video },
      //   ],
      // },
      // {
      //   type: "buttons",
      //   key: "ctaButtons",
      //   label: "Call To Action Buttons",
      //   options: ["Book Site Visit", "Call Now", "Reply Now"],
      // },
    ],
  },
  sms: {
    title: "SMS Follow-Up Workflow",
    description:
      "Configure multiple automated SMS follow-ups based on timing and conditions.",
    stepTitle: "SMS Follow-Up",
    sendText: "Only send during working hours",
    defaultContent: `Hi {{CustomerName}}, thank you for your interest in {{ProjectName}}. Our team will contact you shortly. - Shreyas One City`,
    fields: [
      {
        type: "input",
        key: "senderId",
        label: "Sender ID",
        placeholder: "Example: SHRYAS",
      },
      {
        type: "textarea",
        key: "content",
        label: "SMS Content",
        placeholder: "Enter SMS message...",
      },
    ],
  },
};

export const emailTemplatePresets = {
  "Welcome Message": {
    subject: "Welcome to Shreyas One City",
    content: `Dear {{CustomerName}},

Thank you for registering your interest in {{ProjectName}}.

Our team will contact you shortly with complete project details.

Regards,
Shreyas One City Team`,
  },

  "Project Introduction": {
    subject: "Project Details - Shreyas One City",
    content: `Dear {{CustomerName}},

Thank you for your interest in {{ProjectName}}.

Shreyas One City offers premium plots with excellent location, planning, and investment value.

Regards,
Shreyas One City Team`,
  },

  "Site Visit Invitation": {
    subject: "Schedule Your Site Visit - Shreyas One City",
    content: `Dear {{CustomerName}},

We would like to invite you for a site visit at {{ProjectName}}.

Our team will help you with location details, plot availability, and pricing.

Regards,
Shreyas One City Team`,
  },

  "Price Details": {
    subject: "Plot Price Details - Shreyas One City",
    content: `Dear {{CustomerName}},

Thank you for your interest in {{ProjectName}}.

Our sales team will share current plot availability, pricing, and payment details with you.

Regards,
Shreyas One City Team`,
  },

  "Loan Assistance": {
    subject: "Loan Assistance Available - Shreyas One City",
    content: `Dear {{CustomerName}},

We can assist you with loan and documentation support for {{ProjectName}}.

Please contact our team for more details.

Regards,
Shreyas One City Team`,
  },

  "Final Reminder": {
    subject: "Final Follow-Up - Shreyas One City",
    content: `Dear {{CustomerName}},

This is a final follow-up from {{ProjectName}}.

Our team is available to help you with site visit, plot details, and booking support.

Regards,
Shreyas One City Team`,
  },
};

export const defaultChannelConfigs = {
  whatsapp: {
    numFollowUps: "",
    firstFollowUpValue: "30",
    firstFollowUpUnit: "Minutes",
    nextFollowUpGapValue: "24",
    nextFollowUpGapUnit: "Hours",
    workingHoursStart: "09:00",
    workingHoursEnd: "19:00",
    workingHoursEnabled: true,
    steps: [],
  },

  email: {
    numFollowUps: "",
    firstFollowUpValue: "30",
    firstFollowUpUnit: "Minutes",
    nextFollowUpGapValue: "24",
    nextFollowUpGapUnit: "Hours",
    workingHoursStart: "09:00",
    workingHoursEnd: "19:00",
    workingHoursEnabled: true,
    steps: [],
  },

  sms: {
    numFollowUps: "",
    firstFollowUpValue: "30",
    firstFollowUpUnit: "Minutes",
    nextFollowUpGapValue: "24",
    nextFollowUpGapUnit: "Hours",
    workingHoursStart: "09:00",
    workingHoursEnd: "19:00",
    workingHoursEnabled: true,
    steps: [],
  },

  "ai-call": {
    numFollowUps: "",
    firstFollowUpInterval: "30 Minutes",
    workingHoursStart: "09:00",
    workingHoursEnd: "19:00",
    workingHoursEnabled: true,
  },
};
