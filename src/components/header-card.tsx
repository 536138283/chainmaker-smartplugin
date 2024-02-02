import { Copy, Text } from 'tea-component';
import HeaderIcon from './heaederIcon';
import React, { useMemo } from 'react';

import './header-card.less';
export const HeaderCard = ({
  content,
  icon,
  borderNone,
}: {
  borderNone?: boolean;
  icon: React.ReactNode;
  content: React.ReactNode;
}) => (
  <div className={`header-card ${borderNone ? 'border-none' : ''}`}>
    {icon}
    <div className="header-card-content">{content}</div>
  </div>
);
