
export interface Institution {
  institutionName: string;
  district: string;
  address: string;
  specialty: string[];
  description: string;
  websiteUrl?: string;
  imageUrl?: string;
  logoUrl?: string;
  campus: 'Yes' | 'No' | 'Partial';
  placements: 'Yes' | 'No' | 'Limited' | 'Unknown';
  hostel: 'Yes' | 'No' | 'Limited' | 'Unknown';
  notes?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string | Institution[];
}