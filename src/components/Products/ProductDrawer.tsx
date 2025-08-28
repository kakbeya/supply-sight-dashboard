import React, { useState, Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { useMutation } from '@apollo/client';
import { UPDATE_DEMAND, TRANSFER_STOCK } from '../../graphql/mutations';
import { Product } from '../../types';
import { getProductStatus, formatNumber } from '../../utils/helpers';
import StatusPill from '../UI/StatusPill';
import ErrorMessage from '../UI/ErrorMessage';
import { XMarkIcon } from '../icons';

interface ProductDrawerProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

const ProductDrawer: React.FC<ProductDrawerProps> = ({ product, isOpen, onClose }) => {
  const [updateDemand] = useMutation(UPDATE_DEMAND, {
    refetchQueries: ['GetProducts'],
    awaitRefetchQueries: true,
  });
  const [transferStock] = useMutation(TRANSFER_STOCK, {
    refetchQueries: ['GetProducts'], 
    awaitRefetchQueries: true,
  });

  const [demandValue, setDemandValue] = useState('');
  const [transferQuantity, setTransferQuantity] = useState('');
  const [targetWarehouse, setTargetWarehouse] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [transferError, setTransferError] = useState<string | null>(null);

  React.useEffect(() => {
    if (product) {
      setDemandValue(product.demand.toString());
      setTransferQuantity('');
      setTargetWarehouse('');
      setError(null); // Clear error when product changes
      setTransferError(null); // Clear transfer error when product changes
    }
  }, [product]);

  const handleUpdateDemand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;

    setIsUpdating(true);
    setError(null);
    try {
      await updateDemand({
        variables: {
          productId: product.id,
          demand: parseInt(demandValue),
        },
      });
      // Success feedback could be added here
    } catch (error) {
      console.error('Error updating demand:', error);
      setError('Failed to update demand. Please try again.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleTransferStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;

    const quantity = parseInt(transferQuantity);
    
    // Clear previous errors
    setTransferError(null);
    
    // Validate inputs
    if (!targetWarehouse) {
      setTransferError('Please select a target warehouse.');
      return;
    }
    
    if (isNaN(quantity) || quantity <= 0) {
      setTransferError('Please enter a valid quantity.');
      return;
    }
    
    if (quantity > product.stock) {
      setTransferError(`Insufficient stock. Available: ${product.stock} units.`);
      return;
    }
    
    if (targetWarehouse === product.warehouse) {
      setTransferError('Cannot transfer to the same warehouse.');
      return;
    }

    setIsUpdating(true);
    try {
      await transferStock({
        variables: {
          productId: product.id,
          fromWarehouse: product.warehouse,
          toWarehouse: targetWarehouse,
          quantity: quantity,
        },
      });
      setTransferQuantity('');
      setTargetWarehouse('');
      // Success feedback could be added here
    } catch (error) {
      console.error('Error transferring stock:', error);
      setTransferError('Transfer failed. Please try again.');
    } finally {
      setIsUpdating(false);
    }
  };

  // Clear transfer error when inputs change
  const handleTransferQuantityChange = (value: string) => {
    setTransferQuantity(value);
    if (transferError) setTransferError(null);
  };

  const handleTargetWarehouseChange = (value: string) => {
    setTargetWarehouse(value);
    if (transferError) setTransferError(null);
  };

  if (!product) return null;

  return (
    <Transition.Root show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-in-out duration-500"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in-out duration-500"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-hidden">
          <div className="absolute inset-0 overflow-hidden">
            <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
              <Transition.Child
                as={Fragment}
                enter="transform transition ease-in-out duration-500 sm:duration-700"
                enterFrom="translate-x-full"
                enterTo="translate-x-0"
                leave="transform transition ease-in-out duration-500 sm:duration-700"
                leaveFrom="translate-x-0"
                leaveTo="translate-x-full"
              >
                <Dialog.Panel className="pointer-events-auto w-screen max-w-md">
                  <div className="flex h-full flex-col overflow-y-scroll bg-white py-6 shadow-xl">
                    <div className="px-4 sm:px-6">
                      <div className="flex items-start justify-between">
                        <Dialog.Title className="text-lg font-medium text-gray-900">
                          Product Details
                        </Dialog.Title>
                        <div className="ml-3 flex h-7 items-center">
                          <button
                            type="button"
                            className="rounded-md bg-white text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                            onClick={onClose}
                          >
                            <span className="sr-only">Close panel</span>
                            <XMarkIcon className="h-6 w-6" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="relative mt-6 flex-1 px-4 sm:px-6">
                      {/* Error Message */}
                      {error && (
                        <div className="mb-6">
                          <ErrorMessage
                            title="Operation Failed"
                            message={error}
                            onRetry={() => setError(null)}
                          />
                        </div>
                      )}

                      {/* Product Information */}
                      <div className="space-y-6">
                        <div>
                          <h3 className="text-lg font-medium text-gray-900 mb-4">
                            {product.name}
                          </h3>
                          
                          <dl className="space-y-3">
                            <div>
                              <dt className="text-sm font-medium text-gray-500">Product ID</dt>
                              <dd className="text-sm text-gray-900">{product.id}</dd>
                            </div>
                            <div>
                              <dt className="text-sm font-medium text-gray-500">SKU</dt>
                              <dd className="text-sm text-gray-900">{product.sku}</dd>
                            </div>
                            <div>
                              <dt className="text-sm font-medium text-gray-500">Warehouse</dt>
                              <dd className="text-sm text-gray-900">{product.warehouse}</dd>
                            </div>
                            <div>
                              <dt className="text-sm font-medium text-gray-500">Stock</dt>
                              <dd className="text-sm text-gray-900">{formatNumber(product.stock)}</dd>
                            </div>
                            <div>
                              <dt className="text-sm font-medium text-gray-500">Demand</dt>
                              <dd className="text-sm text-gray-900">{formatNumber(product.demand)}</dd>
                            </div>
                            <div>
                              <dt className="text-sm font-medium text-gray-500">Status</dt>
                              <dd className="text-sm text-gray-900">
                                <StatusPill status={getProductStatus(product)} />
                              </dd>
                            </div>
                          </dl>
                        </div>

                        {/* Update Demand Form */}
                        <div className="border-t border-gray-200 pt-6">
                          <h4 className="text-md font-medium text-gray-900 mb-4">Update Demand</h4>
                          <form onSubmit={handleUpdateDemand} className="space-y-4">
                            <div>
                              <label htmlFor="demand" className="block text-sm font-medium text-gray-700">
                                New Demand
                              </label>
                              <input
                                type="number"
                                id="demand"
                                min="0"
                                value={demandValue}
                                onChange={(e) => setDemandValue(e.target.value)}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                required
                              />
                            </div>
                            <button
                              type="submit"
                              disabled={isUpdating}
                              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                            >
                              {isUpdating ? 'Updating...' : 'Update Demand'}
                            </button>
                          </form>
                        </div>

                        {/* Transfer Stock Form */}
                        <div className="border-t border-gray-200 pt-6">
                          <h4 className="text-md font-medium text-gray-900 mb-4">Transfer Stock</h4>
                          <form onSubmit={handleTransferStock} className="space-y-4">
                            <div>
                              <label htmlFor="quantity" className="block text-sm font-medium text-gray-700">
                                Quantity (Available: {product.stock})
                              </label>
                              <input
                                type="number"
                                id="quantity"
                                min="1"
                                max={product.stock}
                                value={transferQuantity}
                                onChange={(e) => handleTransferQuantityChange(e.target.value)}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                placeholder="Enter quantity to transfer"
                              />
                            </div>
                            <div>
                              <label htmlFor="target-warehouse" className="block text-sm font-medium text-gray-700">
                                To Warehouse
                              </label>
                              <select
                                id="target-warehouse"
                                value={targetWarehouse}
                                onChange={(e) => handleTargetWarehouseChange(e.target.value)}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                              >
                                <option value="">Select warehouse</option>
                                {['BLR-A', 'PNQ-C', 'DEL-B'].filter(warehouse => warehouse !== product.warehouse).map(warehouse => (
                                  <option key={warehouse} value={warehouse}>{warehouse}</option>
                                ))}
                              </select>
                            </div>
                            
                            {/* Transfer Error Display */}
                            {transferError && (
                              <div className="rounded-md bg-red-50 p-3">
                                <div className="text-sm text-red-700">
                                  {transferError}
                                </div>
                              </div>
                            )}
                            
                            <button
                              type="submit"
                              disabled={isUpdating || !transferQuantity || !targetWarehouse}
                              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
                            >
                              {isUpdating ? 'Transferring...' : 'Transfer Stock'}
                            </button>
                          </form>
                        </div>
                      </div>
                    </div>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
};

export default ProductDrawer;
