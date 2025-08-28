import { gql } from '@apollo/client';

export const UPDATE_DEMAND = gql`
  mutation UpdateDemand($productId: String!, $demand: Int!) {
    updateDemand(productId: $productId, demand: $demand) {
      id
      demand
    }
  }
`;

export const TRANSFER_STOCK = gql`
  mutation TransferStock($productId: String!, $fromWarehouse: String!, $toWarehouse: String!, $quantity: Int!) {
    transferStock(productId: $productId, fromWarehouse: $fromWarehouse, toWarehouse: $toWarehouse, quantity: $quantity) {
      id
      stock
      warehouse
    }
  }
`;
