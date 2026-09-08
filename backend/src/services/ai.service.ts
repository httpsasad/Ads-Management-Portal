export interface AICopyRequest {
  productName: string;
  productDescription: string;
  targetAudience?: string;
}

export interface AICopyResponse {
  meta: {
    primaryText: string;
    headline: string;
    callToAction: string;
  };
  google: {
    headline1: string; // Max 30 chars
    headline2: string; // Max 30 chars
    description: string; // Max 90 chars
  };
  tiktok: {
    caption: string;
    hashtags: string[];
    callToAction: string;
  };
}

export class AICopywriterService {
  public static async generateAdCopy(request: AICopyRequest): Promise<AICopyResponse> {
    const { productName, productDescription } = request;

    // Smart generator logic tailored to platform specs
    return {
      meta: {
        headline: `Transform Your Experience with ${productName}! 🚀`,
        primaryText: `${productDescription} Discover why thousands of customers love ${productName}. Order today and receive an exclusive limited-time discount with fast delivery!`,
        callToAction: 'Shop Now'
      },
      google: {
        headline1: `${productName} Official Store`.slice(0, 30),
        headline2: 'Best Deals & Fast Shipping'.slice(0, 30),
        description: `Explore ${productName}. ${productDescription}`.slice(0, 90)
      },
      tiktok: {
        caption: `Wait till you see this! 🔥 ${productName} is taking over! #fyp #musthaves`,
        hashtags: ['#fyp', '#viral', '#trending', '#musthave'],
        callToAction: 'Learn More'
      }
    };
  }
}
