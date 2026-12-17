import { createClient } from '@supabase/supabase-js';
import { mockStorage } from './mockStorage';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

// Use mock client if no env vars are set (development mode)
const useMockClient = !supabaseUrl || !supabaseAnonKey || supabaseUrl === 'your-project-url-here';

export const supabase = useMockClient 
  ? createMockSupabaseClient() 
  : createClient(supabaseUrl, supabaseAnonKey);

// Mock Supabase client for development without database
function createMockSupabaseClient() {
  console.warn('🔧 Using mock Supabase client with localStorage - no database connection');
  
  // NEVER auto-login - always start with no session for security
  let currentUser: any = null;
  let currentProfile: any = null;
  let mockSession: any = null;

  const mockSpace = {
    id: 'mock-space-1',
    name: 'Keuangan Raju & Jovita',
    partner1_name: 'Raju',
    partner2_name: 'Jovita',
    invite_code: 'MOCK123',
    created_at: new Date().toISOString(),
  };

  return {
    auth: {
      getSession: async () => ({ 
        data: { session: mockSession }, 
        error: null 
      }),
      getUser: async () => ({ 
        data: { user: currentUser }, 
        error: null 
      }),
      onAuthStateChange: (callback: any) => {
        if (mockSession) {
          setTimeout(() => callback('SIGNED_IN', mockSession), 100);
        }
        return { data: { subscription: { unsubscribe: () => {} } } };
      },
      signOut: async () => {
        currentUser = null;
        currentProfile = null;
        mockSession = null;
        return { error: null };
      },
      signInWithPassword: async (credentials: { email: string; password: string }) => {
        // Handle login as Raju or Jovita
        if (credentials.email === 'raju@example.com') {
          currentUser = { id: 'mock-user-1', email: 'raju@example.com' };
          currentProfile = {
            id: 'mock-user-1',
            email: 'raju@example.com',
            full_name: 'Raju',
            space_id: 'mock-space-1',
            partner_id: null,
            created_at: new Date().toISOString(),
          };
        } else if (credentials.email === 'jovita@example.com') {
          currentUser = { id: 'mock-user-2', email: 'jovita@example.com' };
          currentProfile = {
            id: 'mock-user-2',
            email: 'jovita@example.com',
            full_name: 'Jovita',
            space_id: 'mock-space-1',
            partner_id: null,
            created_at: new Date().toISOString(),
          };
        } else {
          return { data: { session: null }, error: { message: 'Invalid credentials' } };
        }
        
        mockSession = { user: currentUser };
        return { data: { session: mockSession }, error: null };
      },
      signUp: async () => ({ data: { session: mockSession }, error: null }),
    },
    from: (table: string) => {
      const builder: any = {
        select: (columns = '*') => {
          const selectBuilder: any = {
            eq: (column: string, value: any) => {
              const eqBuilder: any = {
                maybeSingle: async () => {
                  if (table === 'profiles') return { data: currentProfile, error: null };
                  if (table === 'spaces') return { data: mockSpace, error: null };
                  return { data: null, error: null };
                },
                order: (col: string, opts?: any) => {
                  const orderBuilder: any = {
                    order: (col2: string, opts2?: any) => {
                      if (table === 'transactions') {
                        return Promise.resolve({ data: mockStorage.getTransactions(), error: null });
                      }
                      if (table === 'savings_categories') {
                        return Promise.resolve({ data: mockStorage.getCategories(), error: null });
                      }
                      if (table === 'savings_allocations') {
                        return Promise.resolve({ data: mockStorage.getAllocations(), error: null });
                      }
                      return Promise.resolve({ data: [], error: null });
                    },
                  };
                  orderBuilder.then = (resolve: any) => {
                    if (table === 'transactions') {
                      return resolve({ data: mockStorage.getTransactions(), error: null });
                    }
                    if (table === 'savings_categories') {
                      return resolve({ data: mockStorage.getCategories(), error: null });
                    }
                    return resolve({ data: [], error: null });
                  };
                  return orderBuilder;
                },
              };
              eqBuilder.then = (resolve: any) => resolve({ data: [], error: null });
              return eqBuilder;
            },
            order: (col: string, opts?: any) => {
              const orderBuilder: any = {
                order: (col2: string, opts2?: any) => {
                  if (table === 'transactions') {
                    return Promise.resolve({ data: mockStorage.getTransactions(), error: null });
                  }
                  return Promise.resolve({ data: [], error: null });
                },
              };
              orderBuilder.then = (resolve: any) => {
                if (table === 'transactions') {
                  return resolve({ data: mockStorage.getTransactions(), error: null });
                }
                if (table === 'savings_categories') {
                  return resolve({ data: mockStorage.getCategories(), error: null });
                }
                return resolve({ data: [], error: null });
              };
              return orderBuilder;
            },
          };
          selectBuilder.then = (resolve: any) => {
            if (table === 'profiles') return resolve({ data: [currentProfile], error: null });
            if (table === 'spaces') return resolve({ data: [mockSpace], error: null });
            if (table === 'transactions') return resolve({ data: mockStorage.getTransactions(), error: null });
            if (table === 'savings_categories') return resolve({ data: mockStorage.getCategories(), error: null });
            return resolve({ data: [], error: null });
          };
          return selectBuilder;
        },
        insert: (data: any) => {
          const insertBuilder: any = {
            select: () => ({
              single: async () => {
                if (table === 'transactions') {
                  const newData = mockStorage.addTransaction(data);
                  return { data: newData, error: null };
                }
                if (table === 'savings_categories') {
                  const newData = mockStorage.addCategory(data);
                  return { data: newData, error: null };
                }
                if (table === 'savings_allocations') {
                  const newData = mockStorage.addAllocation(data);
                  return { data: newData, error: null };
                }
                return { data, error: null };
              },
            }),
          };
          insertBuilder.then = (resolve: any) => {
            if (table === 'transactions') {
              const newData = mockStorage.addTransaction(data);
              return resolve({ data: newData, error: null });
            }
            if (table === 'savings_categories') {
              const newData = mockStorage.addCategory(data);
              return resolve({ data: newData, error: null });
            }
            if (table === 'savings_allocations') {
              const newData = mockStorage.addAllocation(data);
              return resolve({ data: newData, error: null });
            }
            return resolve({ data: null, error: null });
          };
          return insertBuilder;
        },
        update: (data: any) => ({
          eq: (column: string, value: any) => {
            if (table === 'transactions') {
              mockStorage.updateTransaction(value, data);
            } else if (table === 'savings_categories') {
              mockStorage.updateCategory(value, data);
            }
            return Promise.resolve({ data: null, error: null });
          },
        }),
        delete: () => ({
          eq: (column: string, value: any) => {
            if (table === 'transactions') {
              mockStorage.deleteTransaction(value);
            } else if (table === 'savings_categories') {
              mockStorage.deleteCategory(value);
            }
            return Promise.resolve({ data: null, error: null });
          },
        }),
        upsert: (data: any, options?: any) => Promise.resolve({ data: null, error: null }),
      };
      return builder;
    },
    channel: (name: string) => ({
      on: function(this: any, ...args: any[]) {
        return this;
      },
      subscribe: () => {},
    }),
    removeChannel: () => {},
  } as any;
}
