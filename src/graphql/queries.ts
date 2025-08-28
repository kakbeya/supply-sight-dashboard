import { gql } from '@apollo/client';

export const GET_PRODUCTS = gql`
  query GetProducts($filters: ProductFilters) {
    products(filters: $filters) {
      id
      name
      sku
      warehouse
      stock
      demand
    }
  }
`;

export const GET_WAREHOUSES = gql`
  query GetWarehouses {
    warehouses
  }
`;

export const GET_KPIS = gql`
  query GetKPIs($range: String!) {
    kpis(range: $range) {
      totalStock
      totalDemand
      fillRate
      trend {
        date
        stock
        demand
      }
    }
  }
`;
