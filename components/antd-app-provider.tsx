"use client";

import { AntdRegistry } from "@ant-design/nextjs-registry";
import { App, ConfigProvider } from "antd";
import viVN from "antd/locale/vi_VN";

const clinicAntdTheme = {
  token: {
    colorPrimary: "#287bc0",
    colorLink: "#287bc0",
    borderRadius: 9,
    fontFamily: "var(--font-roboto), Roboto, system-ui, sans-serif"
  },
  components: {
    DatePicker: {
      controlHeight: 46,
      fontSize: 15,
      paddingBlock: 11,
      paddingInline: 12
    }
  }
};

export function AntdAppProvider({ children }: { children: React.ReactNode }) {
  return (
    <AntdRegistry>
      <ConfigProvider locale={viVN} theme={clinicAntdTheme}>
        <App message={{ top: 96, maxCount: 2 }}>{children}</App>
      </ConfigProvider>
    </AntdRegistry>
  );
}