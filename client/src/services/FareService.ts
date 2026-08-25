import mlApi from '../lib/mlApi';

// Safari car tiers mapped to the vehicle categories the fare model was trained on.
export const ML_VEHICLE_TYPE: Record<'GO' | 'XL' | 'PREMIER', string> = {
  GO: 'Go Mini',
  XL: 'Uber XL',
  PREMIER: 'Premier Sedan',
};

export interface FarePredictionRequest {
  rideDistanceKm: number;
  carType: 'GO' | 'XL' | 'PREMIER';
  paymentMethod?: 'Wallet' | 'Card' | 'Cash';
  rideTime?: string; // ISO string, defaults to now on the server
}

export interface ShapFeatureContribution {
  feature: string;
  value: number;
  contribution: number;
}

export interface FarePrediction {
  predictedFare: number;
  currency: string;
  shapExplanation: {
    baseValue: number;
    features: ShapFeatureContribution[];
  } | null;
}

export const FareService = {
  async predictFare({
    rideDistanceKm,
    carType,
    paymentMethod = 'Wallet',
    rideTime,
  }: FarePredictionRequest): Promise<FarePrediction> {
    const response = await mlApi.post('/predict', {
      ride_distance: rideDistanceKm,
      vehicle_type: ML_VEHICLE_TYPE[carType],
      payment_method: paymentMethod,
      ride_time: rideTime ?? new Date().toISOString(),
    });

    const data = response.data;
    return {
      predictedFare: data.predicted_fare,
      currency: data.currency,
      shapExplanation: data.shap_explanation
        ? {
            baseValue: data.shap_explanation.base_value,
            features: data.shap_explanation.features,
          }
        : null,
    };
  },
};
