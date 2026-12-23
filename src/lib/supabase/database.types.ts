import type { MachineryTypeDb } from "@/lib/types/machinery";
import type { DefectSeverity, InspectionStage, OrderStatus } from "@/lib/types/product-inspection";

export type MachineryType = MachineryTypeDb;
export type InspectionOutcome = "Pass" | "Fail" | "Monitor" | "Compliant" | "Defect";
export type CertificateStatus = "Pass" | "Fail" | "Monitor" | "Unknown";
export type CertificateMachineryType = MachineryType | "Unknown";
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      clients: {
        Row: {
          id: string;
          name: string;
          address: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          address?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          address?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      assets: {
        Row: {
          id: string;
          client_id: string;
          asset_id_serial: string;
          machinery_type: MachineryType;
          site_location: string;
          commissioning_date: string;
          next_inspection_due: string | null;
          swl: string | null;
          notes: string | null;
          description: string | null;
          manufacture_date: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          client_id: string;
          asset_id_serial: string;
          machinery_type: MachineryType;
          site_location: string;
          commissioning_date: string;
          next_inspection_due?: string | null;
          swl?: string | null;
          notes?: string | null;
          description?: string | null;
          manufacture_date?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          client_id?: string;
          asset_id_serial?: string;
          machinery_type?: MachineryType;
          site_location?: string;
          commissioning_date?: string;
          next_inspection_due?: string | null;
          swl?: string | null;
          notes?: string | null;
          description?: string | null;
          manufacture_date?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "assets_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          id: string;
          client_id: string | null;
          is_been_admin: boolean;
          full_name: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          client_id?: string | null;
          is_been_admin?: boolean;
          full_name?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          client_id?: string | null;
          is_been_admin?: boolean;
          full_name?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "profiles_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
        ];
      };
      inspections: {
        Row: {
          id: string;
          asset_id: string;
          inspection_date: string;
          outcome: InspectionOutcome;
          reference: string | null;
          examiner_notes: string | null;
          reason_for_exam: string | null;
          examiner_name: string | null;
          examiner_qualifications: string | null;
          examiner_employer: string | null;
          defects: string | null;
          defect_remedy_by: string | null;
          test_details: string | null;
          inspection_type: string | null;
          test_results: Json | null;
          next_examination_due: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          asset_id: string;
          inspection_date: string;
          outcome: InspectionOutcome;
          reference?: string | null;
          examiner_notes?: string | null;
          reason_for_exam?: string | null;
          examiner_name?: string | null;
          examiner_qualifications?: string | null;
          examiner_employer?: string | null;
          defects?: string | null;
          defect_remedy_by?: string | null;
          test_details?: string | null;
          inspection_type?: string | null;
          test_results?: Json | null;
          next_examination_due?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          asset_id?: string;
          inspection_date?: string;
          outcome?: InspectionOutcome;
          reference?: string | null;
          examiner_notes?: string | null;
          reason_for_exam?: string | null;
          examiner_name?: string | null;
          examiner_qualifications?: string | null;
          examiner_employer?: string | null;
          defects?: string | null;
          defect_remedy_by?: string | null;
          test_details?: string | null;
          inspection_type?: string | null;
          test_results?: Json | null;
          next_examination_due?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "inspections_asset_id_fkey";
            columns: ["asset_id"];
            isOneToOne: false;
            referencedRelation: "assets";
            referencedColumns: ["id"];
          },
        ];
      };
      certificates: {
        Row: {
          id: string;
          user_id: string;
          asset_id: string | null;
          created_at: string;
          asset_name: string;
          serial_or_model_number: string;
          inspection_date: string | null;
          expiry_date: string | null;
          inspector_or_company: string;
          status: CertificateStatus;
          client_name: string;
          site_location: string;
          machinery_type: CertificateMachineryType;
          certificate_reference: string;
          examiner_notes: string;
          file_path: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          asset_id?: string | null;
          created_at?: string;
          asset_name?: string;
          serial_or_model_number?: string;
          inspection_date?: string | null;
          expiry_date?: string | null;
          inspector_or_company?: string;
          status?: CertificateStatus;
          client_name?: string;
          site_location?: string;
          machinery_type?: CertificateMachineryType;
          certificate_reference?: string;
          examiner_notes?: string;
          file_path?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          asset_id?: string | null;
          created_at?: string;
          asset_name?: string;
          serial_or_model_number?: string;
          inspection_date?: string | null;
          expiry_date?: string | null;
          inspector_or_company?: string;
          status?: CertificateStatus;
          client_name?: string;
          site_location?: string;
          machinery_type?: CertificateMachineryType;
          certificate_reference?: string;
          examiner_notes?: string;
          file_path?: string | null;
        };
        Relationships: [];
      };
      pre_use_checks: {
        Row: {
          id: string;
          asset_id: string;
          checked_on: string;
          checked_by: string;
          result: "OK" | "Fault";
          items: Json;
          fault_notes: string | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          asset_id: string;
          checked_on: string;
          checked_by: string;
          result: "OK" | "Fault";
          items?: Json;
          fault_notes?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          asset_id?: string;
          checked_on?: string;
          checked_by?: string;
          result?: "OK" | "Fault";
          items?: Json;
          fault_notes?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "pre_use_checks_asset_id_fkey";
            columns: ["asset_id"];
            isOneToOne: false;
            referencedRelation: "assets";
            referencedColumns: ["id"];
          },
        ];
      };
      product_categories: {
        Row: { id: string; name: string; sort_order: number; created_at: string; updated_at: string };
        Insert: { id?: string; name: string; sort_order?: number; created_at?: string; updated_at?: string };
        Update: { id?: string; name?: string; sort_order?: number; created_at?: string; updated_at?: string };
        Relationships: [];
      };
      inspection_templates: {
        Row: {
          id: string;
          category_id: string;
          name: string;
          version: number;
          is_active: boolean;
          checklist: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          category_id: string;
          name: string;
          version?: number;
          is_active?: boolean;
          checklist?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          category_id?: string;
          name?: string;
          version?: number;
          is_active?: boolean;
          checklist?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "inspection_templates_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "product_categories";
            referencedColumns: ["id"];
          },
        ];
      };
      inspection_orders: {
        Row: {
          id: string;
          reference: string | null;
          client_id: string | null;
          category_id: string;
          template_id: string | null;
          stage: InspectionStage;
          status: OrderStatus;
          target_date: string;
          product_name: string;
          po_number: string | null;
          order_quantity: number | null;
          factory_name: string;
          factory_address: string | null;
          factory_city: string | null;
          factory_country: string | null;
          factory_contact: string | null;
          aql_inspection_level: string;
          aql_critical: number;
          aql_major: number;
          aql_minor: number;
          notes: string | null;
          inspection_date: string | null;
          inspector_name: string | null;
          checklist_results: Json;
          inspection_result: "Pass" | "Fail" | null;
          completed_at: string | null;
          started_at: string | null;
          contractor_id: string | null;
          start_latitude: number | null;
          start_longitude: number | null;
          start_accuracy_m: number | null;
          created_by: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          reference?: string | null;
          client_id?: string | null;
          category_id: string;
          template_id?: string | null;
          stage: InspectionStage;
          status?: OrderStatus;
          target_date: string;
          product_name: string;
          po_number?: string | null;
          order_quantity?: number | null;
          factory_name: string;
          factory_address?: string | null;
          factory_city?: string | null;
          factory_country?: string | null;
          factory_contact?: string | null;
          aql_inspection_level?: string;
          aql_critical?: number;
          aql_major?: number;
          aql_minor?: number;
          notes?: string | null;
          inspection_date?: string | null;
          inspector_name?: string | null;
          checklist_results?: Json;
          inspection_result?: "Pass" | "Fail" | null;
          completed_at?: string | null;
          started_at?: string | null;
          contractor_id?: string | null;
          start_latitude?: number | null;
          start_longitude?: number | null;
          start_accuracy_m?: number | null;
          created_by?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["inspection_orders"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "inspection_orders_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "inspection_orders_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "product_categories";
            referencedColumns: ["id"];
          },
        ];
      };
      inspection_rates: {
        Row: {
          country_code: string;
          country_name: string;
          currency: string;
          day_rate: number;
          margin_percent: number;
          travel_fee: number;
          min_price: number;
          pilot_price: number | null;
          pilot_places_left: number;
          active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          country_code: string;
          country_name: string;
          currency?: string;
          day_rate: number;
          margin_percent?: number;
          travel_fee?: number;
          min_price?: number;
          pilot_price?: number | null;
          pilot_places_left?: number;
          active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["inspection_rates"]["Insert"]>;
        Relationships: [];
      };
      instant_quotes: {
        Row: {
          id: string;
          service: string;
          product: string;
          category: string | null;
          complexity: string | null;
          units: number;
          cartons: number | null;
          country_code: string;
          location: string;
          goods_ready: string;
          sample_size: number | null;
          inspector_days: number | null;
          currency: string | null;
          price: number | null;
          standard_price: number | null;
          is_pilot: boolean;
          priced: boolean;
          manual_reason: string | null;
          checks: string[];
          ai_used: boolean;
          status: "Quoted" | "Booked" | "Confirmed" | "Cancelled";
          name: string | null;
          company: string | null;
          email: string | null;
          phone: string | null;
          notes: string | null;
          booked_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          service: string;
          product: string;
          category?: string | null;
          complexity?: string | null;
          units: number;
          cartons?: number | null;
          country_code: string;
          location?: string;
          goods_ready?: string;
          sample_size?: number | null;
          inspector_days?: number | null;
          currency?: string | null;
          price?: number | null;
          standard_price?: number | null;
          is_pilot?: boolean;
          priced?: boolean;
          manual_reason?: string | null;
          checks?: string[];
          ai_used?: boolean;
          status?: "Quoted" | "Booked" | "Confirmed" | "Cancelled";
          name?: string | null;
          company?: string | null;
          email?: string | null;
          phone?: string | null;
          notes?: string | null;
          booked_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["instant_quotes"]["Insert"]>;
        Relationships: [];
      };
      issued_certificates: {
        Row: {
          id: string;
          code: string;
          kind: "product_inspection";
          order_id: string | null;
          client_id: string | null;
          version: number;
          previous_certificate_id: string | null;
          superseded_by: string | null;
          status: "issued" | "superseded" | "withdrawn";
          defect_flag: boolean;
          expires_on: string | null;
          details: Json;
          issued_by: string | null;
          issued_at: string;
          pdf_path: string | null;
          pdf_sha256: string | null;
          withdrawn_at: string | null;
          withdrawn_reason: string | null;
          scan_count: number;
          last_scanned_at: string | null;
          pdf_checks_passed: number;
          pdf_checks_failed: number;
        };
        Insert: never;
        Update: {
          status?: "issued" | "superseded" | "withdrawn";
          pdf_path?: string | null;
          pdf_sha256?: string | null;
          withdrawn_at?: string | null;
          withdrawn_reason?: string | null;
        };
        Relationships: [];
      };
      certificate_events: {
        Row: {
          id: string;
          certificate_id: string;
          event: "issued" | "superseded" | "withdrawn";
          actor: string | null;
          reason: string | null;
          created_at: string;
        };
        Insert: {
          certificate_id: string;
          event: "issued" | "superseded" | "withdrawn";
          actor?: string | null;
          reason?: string | null;
        };
        Update: never;
        Relationships: [];
      };
      certificate_settings: {
        Row: { id: boolean; show_inspector_names: boolean; updated_at: string };
        Insert: { id?: boolean; show_inspector_names?: boolean; updated_at?: string };
        Update: { show_inspector_names?: boolean; updated_at?: string };
        Relationships: [];
      };
      contractors: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          regions: string[];
          approved_categories: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          regions?: string[];
          approved_categories?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["contractors"]["Insert"]>;
        Relationships: [];
      };
      defect_logs: {
        Row: {
          id: string;
          order_id: string;
          severity: DefectSeverity;
          description: string;
          checklist_section: string | null;
          quantity: number;
          photo_url: string | null;
          created_by: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          severity: DefectSeverity;
          description: string;
          checklist_section?: string | null;
          quantity?: number;
          photo_url?: string | null;
          created_by?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["defect_logs"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "defect_logs_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "inspection_orders";
            referencedColumns: ["id"];
          },
        ];
      };
      due_reminders: {
        Row: {
          id: string;
          asset_id: string;
          due_date: string;
          stage: "30_days" | "7_days" | "overdue";
          customer_emails: string[];
          sent_at: string;
        };
        Insert: {
          id?: string;
          asset_id: string;
          due_date: string;
          stage: "30_days" | "7_days" | "overdue";
          customer_emails?: string[];
          sent_at?: string;
        };
        Update: {
          id?: string;
          asset_id?: string;
          due_date?: string;
          stage?: "30_days" | "7_days" | "overdue";
          customer_emails?: string[];
          sent_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "due_reminders_asset_id_fkey";
            columns: ["asset_id"];
            isOneToOne: false;
            referencedRelation: "assets";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      current_contractor_id: { Args: Record<string, never>; Returns: string | null };
      find_user_by_email: { Args: { p_email: string }; Returns: { id: string; full_name: string | null }[] };
      issue_certificate: {
        Args: {
          p_code: string;
          p_kind: string;
          p_order_id: string;
          p_client_id: string | null;
          p_details: Json;
          p_defect_flag: boolean;
          p_expires_on: string | null;
          p_issued_by: string | null;
        };
        Returns: Database["public"]["Tables"]["issued_certificates"]["Row"];
      };
      rate_limit_hit: { Args: { p_key: string; p_max: number; p_window_seconds: number }; Returns: boolean };
      record_certificate_scan: { Args: { p_certificate_id: string }; Returns: undefined };
      record_certificate_pdf_check: { Args: { p_certificate_id: string; p_matched: boolean }; Returns: undefined };
      take_pilot_place: { Args: { p_country: string }; Returns: boolean };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
