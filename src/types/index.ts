export interface User {
    id: string;
    email: string;
    role: 'AGENT' | 'ADMIN';
    agentId?: string | null;
    name: string;
    phone?: string | null;
    commissionPercentage: number;
    isActive: boolean;
}

export interface Customer {
    id: string;
    name: string;
    mobile: string;
    address?: string | null;
    agentId: string;
    isActive: boolean;
}

export interface Collection {
    id: string;
    customerId: string;
    agentId: string;
    amount: number;
    date: Date;
    remark?: string | null;
    syncStatus: 'PENDING' | 'SYNCED' | 'FAILED';
    localId?: string | null;
}

export interface CollectionWithDetails extends Collection {
    customer: Customer;
    agent: User;
}

export interface CommissionRule {
    id: string;
    agentId: string;
    percentage: number;
    effectiveFrom: Date;
    effectiveTo?: Date | null;
}

export interface SessionUser {
    id: string;
    email: string;
    role: 'AGENT' | 'ADMIN';
    agentId?: string | null;
    name: string;
}

export interface LoginCredentials {
    identifier: string; // email or agentId
    password: string;
}

export interface CollectionFormData {
    customerId: string;
    amount: number;
    date: Date;
    remark?: string;
}

export interface ReportFilters {
    startDate?: Date;
    endDate?: Date;
    agentId?: string;
    customerId?: string;
}

export interface CollectionSummary {
    totalAmount: number;
    totalCount: number;
    totalCommission: number;
}
