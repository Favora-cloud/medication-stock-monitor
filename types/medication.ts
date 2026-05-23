export type Medication ={
    id: string;
    client_id: string;
    medication_name: string;
    stock_quantity: number;
    unit_type: string;
    dosage_per_admin: number;
    daily_frequency: number;
    daily_usage: number;
    notes: string | null;
    created_at: string;
    updated_at: string;
};