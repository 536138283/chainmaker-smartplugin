import { Copy, Text } from 'tea-component';
import HeaderIcon from './heaederIcon';
import React, { useMemo } from 'react';

import './header-card.less';
export const HeaderCard = ({
  content,
  icon,
}: {
  copyText?: string;
  icon: React.ReactNode;
  content: React.ReactNode;
}) => (
  <div className="header-card">
    {icon}
    <div className="header-card-content">{content}</div>
  </div>
);
