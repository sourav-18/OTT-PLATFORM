import React from 'react'

import {
  Video,
  HardDrive,
  Eye,
  Clock,
  ArrowUp,
} from 'lucide-react';

function DashboardStatsComponent({ stats, changes }) {
 const statItems = [
    {
      label: 'Total videos',
      value: stats.totalVideos,
      icon: Video,
      change: changes.totalVideos,
      changeType: 'positive',
    },
    {
      label: 'Storage',
      value: stats.storageUsed,
      icon: HardDrive,
      sub: 'of 10 GB',
    },
    {
      label: 'Views',
      value: stats.totalViews,
      icon: Eye,
      change: changes.totalViews,
      changeType: 'positive',
    },
    {
      label: 'Queue',
      value: stats.queueCount,
      icon: Clock,
      sub: 'processing',
    },
  ];

 return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
      {statItems.map((item, index) => {
        const IconComponent = item.icon;
        return (
          <div key={index} className="stat-card p-4">
            <div className="flex items-center justify-between">
              <span className="text-gray-400 text-xs font-medium">{item.label}</span>
              <IconComponent className="text-indigo-300/50" size={16} />
            </div>
            <p className="text-white text-xl font-light mt-1">{item.value}</p>
            {item.change && (
              <span className="text-emerald-400 text-[10px] flex items-center gap-0.5">
                <ArrowUp size={10} /> {item.change}
              </span>
            )}
            {item.sub && (
              <span className="text-gray-500 text-[10px]">{item.sub}</span>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default DashboardStatsComponent