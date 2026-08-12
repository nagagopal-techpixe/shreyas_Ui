import React from "react";
import { Check } from "lucide-react";
import { channels, colors } from "../leadAutomationConfig";

const ChannelSelection = ({
  selectedChannel,
  setSelectedChannel,
  channelStatus,
  setChannelStatus,
}) => {
  const toggleChannelStatus = (channelId, e) => {
    e.stopPropagation();

    setChannelStatus((prev) => ({
      ...prev,
      [channelId]: !prev[channelId],
    }));
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
      {channels.map((channel) => {
        const Icon = channel.icon;
        const isSelected = selectedChannel === channel.id;
        const isEnabled = channelStatus[channel.id] !== false;

        return (
          <button
            type="button"
            key={channel.id}
            onClick={() => setSelectedChannel(channel.id)}
            className={`relative text-left p-5 rounded-2xl border-2 transition-all duration-200 ${
              isSelected
                ? "shadow-md scale-[1.01]"
                : "border-transparent bg-white hover:border-gray-200 hover:shadow-md"
            } ${!isEnabled ? "opacity-60" : ""}`}
            style={{
              borderColor: isSelected ? colors.gold : undefined,
              backgroundColor: isSelected ? colors.lightGold : "white",
            }}
          >
            {isSelected && (
              <Check
                size={20}
                className="absolute top-3 right-3 stroke-[3]"
                style={{ color: colors.gold }}
              />
            )}

            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
              style={{
                backgroundColor: isSelected ? colors.gold : "#f3f4f6",
                color: isSelected ? colors.navy : "#6b7280",
              }}
            >
              <Icon size={24} />
            </div>

            <h3 className="font-semibold text-gray-900 text-lg mb-1">
              {channel.name}
            </h3>

            <p className="text-sm text-gray-500 leading-relaxed pr-6">
              {channel.desc}
            </p>

            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs font-medium text-gray-400 uppercase">
                {isEnabled ? "Enabled" : "Disabled"}
              </span>

              <button
                type="button"
                onClick={(e) => toggleChannelStatus(channel.id, e)}
                className="relative inline-flex h-5 w-10 rounded-full border-2 border-transparent transition-colors"
                style={{
                  backgroundColor: isEnabled ? colors.navy : "#e5e7eb",
                }}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition ${
                    isEnabled ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </button>
        );
      })}
    </div>
  );
};

export default ChannelSelection;