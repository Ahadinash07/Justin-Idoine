import {
  IDXAutocompleteSuggestion,
  IDXProviderAdapter,
  IDXProviderName,
  IDXProviderStatus,
  IDXSearchParams,
  IDXSearchResult,
} from "@/lib/idx/types";
import { demoIdxAdapter } from "@/lib/idx/providers/demo";
import { simplyRetsSandboxAdapter } from "@/lib/idx/providers/simplyrets-sandbox";
import { repliersAdapter } from "@/lib/idx/providers/repliers";
import { idxBrokerAdapter } from "@/lib/idx/providers/idx-broker";
import { showcaseIdxAdapter } from "@/lib/idx/providers/showcase-idx";
import { ihomefinderAdapter } from "@/lib/idx/providers/ihomefinder";
import { resoWebApiAdapter } from "@/lib/idx/providers/reso";

const PROVIDERS: Record<IDXProviderName, IDXProviderAdapter> = {
  demo: demoIdxAdapter,
  simplyrets_sandbox: simplyRetsSandboxAdapter,
  repliers: repliersAdapter,
  idx_broker: idxBrokerAdapter,
  showcase_idx: showcaseIdxAdapter,
  ihomefinder: ihomefinderAdapter,
  reso_web_api: resoWebApiAdapter,
};

export class IDXService {
  private resolveProviderName(): IDXProviderName {
    const raw = (process.env.IDX_PROVIDER || "simplyrets_sandbox").toLowerCase();
    if (
      raw === "simplyrets_sandbox" ||
      raw === "repliers" ||
      raw === "idx_broker" ||
      raw === "showcase_idx" ||
      raw === "ihomefinder" ||
      raw === "reso_web_api" ||
      raw === "demo"
    ) {
      return raw;
    }
    return "simplyrets_sandbox";
  }

  private getActiveAdapter(): {
    configured: IDXProviderName;
    adapter: IDXProviderAdapter;
  } {
    const configured = this.resolveProviderName();
    const candidate = PROVIDERS[configured];
    if (candidate && candidate.isConfigured()) {
      return { configured, adapter: candidate };
    }
    return { configured, adapter: simplyRetsSandboxAdapter };
  }

  public getStatus(): IDXProviderStatus {
    const { configured, adapter } = this.getActiveAdapter();
    if (adapter.name === "simplyrets_sandbox") {
      return {
        configuredProvider: configured,
        activeProvider: "simplyrets_sandbox",
        isLiveMlsConnected: false,
        statusLabel:
          configured === "simplyrets_sandbox"
            ? "SimplyRETS Free API Sandbox (Live RESO Test Feed)"
            : `${configured} Configured — Using SimplyRETS Free Sandbox Until Keys Added`,
        notice:
          "Connected to SimplyRETS's official free developer API (real-time JSON over HTTPS). Displays SimplyRETS test MLS listings until your licensed MLS credentials are configured.",
        mlsAttributionRequired: true,
      };
    }

    if (adapter.name === "demo") {
      return {
        configuredProvider: configured,
        activeProvider: "demo",
        isLiveMlsConnected: false,
        statusLabel: "Demo Preview Mode (Local Sample Data)",
        notice:
          "Displaying clearly labelled local sample preview listings.",
        mlsAttributionRequired: true,
      };
    }

    return {
      configuredProvider: configured,
      activeProvider: adapter.name,
      isLiveMlsConnected: true,
      statusLabel: `Connected (${adapter.name})`,
      notice: `Live MLS feed active via ${adapter.name}.`,
      mlsAttributionRequired: true,
    };
  }

  public async search(params: IDXSearchParams = {}): Promise<IDXSearchResult> {
    const { adapter } = this.getActiveAdapter();
    const result = await adapter.searchProperties(params);
    return {
      ...result,
      status: {
        ...result.status,
        configuredProvider: this.resolveProviderName(),
      },
    };
  }

  public async getFeatured(limit = 6): Promise<IDXSearchResult> {
    return this.search({ limit, page: 1 });
  }

  public async getListing(listingId: string) {
    const { adapter } = this.getActiveAdapter();
    return adapter.getPropertyById(listingId);
  }

  public async suggest(query: string): Promise<IDXAutocompleteSuggestion[]> {
    const { adapter } = this.getActiveAdapter();
    if (adapter.suggestLocations) {
      return adapter.suggestLocations(query);
    }
    return [];
  }
}

export const idxService = new IDXService();
