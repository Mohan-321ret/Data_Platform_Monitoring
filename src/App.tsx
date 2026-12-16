/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter } from 'react-router-dom';
import { LayoutProvider } from '@/src/contexts/LayoutContext';
import { NotificationProvider } from '@/src/contexts/NotificationContext';
import { ThemeProvider } from '@/src/contexts/ThemeContext';
import { AppRoutes } from '@/src/routes/AppRoutes';

export default function App() {
  return (
    <ThemeProvider>
      <LayoutProvider>
        <NotificationProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </NotificationProvider>
      </LayoutProvider>
    </ThemeProvider>
  );
}
