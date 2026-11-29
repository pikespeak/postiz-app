'use client';

import { createContext, useContext, useMemo } from 'react';
import { Integrations } from '@gitroom/frontend/components/launches/calendar.context';
import dayjs from 'dayjs';
import { newDayjs } from '@gitroom/frontend/components/layout/set.timezone';
export type IntegrationContextType = {
  date: dayjs.Dayjs;
  integration: Integrations | undefined;
  allIntegrations: Integrations[];
  value: Array<{
    content: string;
    id?: string;
    image?: Array<{
      path: string;
      id: string;
    }>;
  }>;
};
export const IntegrationContext = createContext<IntegrationContextType>({
  integration: undefined,
  value: [],
  date: newDayjs(),
  allIntegrations: [],
});
export const useIntegration = () => useContext(IntegrationContext);

// Value of one of the selected channel's settings (additionalSettings), by title
export const useAdditionalSetting = (title: string) => {
  const { integration } = useIntegration();
  return useMemo(() => {
    try {
      return JSON.parse(integration?.additionalSettings || '[]').find(
        (p: any) => p?.title === title
      )?.value;
    } catch (err) {
      return undefined;
    }
  }, [integration?.additionalSettings, title]);
};
