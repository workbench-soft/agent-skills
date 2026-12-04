import { AxeBuilder } from "@axe-core/playwright";
import { browserMatchers } from "@workbench-soft/accessibility-checks";
import { axeSource } from "@workbench-soft/accessibility-checks/axe-source";
import type { Page } from "playwright";
import { expect } from "vitest";

expect.extend(
  browserMatchers((page: Page, options) =>
    new AxeBuilder({ page, axeSource }).options(options).analyze(),
  ),
);
