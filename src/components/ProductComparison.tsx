import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useCart } from '@/context/CartContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { X, ShoppingCart, Download, Share2, Check, Minus, BarChart3, FileText, Table } from 'lucide-react';
import { exportProductComparisonPDF, exportToExcel } from '@/utils/exportUtils';

interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  description: string;
  features: string[];
  tag: string;
  productType: string;
}

interface ProductComparisonProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
}

const ProductComparison: React.FC<ProductComparisonProps> = ({ isOpen, onClose, products }) => {
  const { t } = useTranslation();
  const { addToCart } = useCart();
  // Products are passed as props from parent component

  const addToCartFromComparison = (product: Product) => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      productId: parseInt(product.id)
    }, 1);
    toast.success(`${product.name} added to cart`);
  };

  const exportComparison = (format: 'pdf' | 'excel') => {
    if (format === 'pdf') {
      exportProductComparisonPDF(products, getAllFeatures());
      toast.success('Comparison exported as PDF');
    } else {
      const features = getAllFeatures();
      const tableData = features.map(feature => {
        const row = [feature];
        products.forEach(product => {
          row.push(product.features?.includes(feature) ? 'Yes' : 'No');
        });
        return row;
      });
      
      exportToExcel({
        title: 'Product Comparison',
        headers: ['Feature', ...products.map(p => p.name)],
        rows: tableData,
        filename: 'product-comparison'
      });
      toast.success('Comparison exported as Excel');
    }
  };

  const shareComparison = () => {
    const comparisonUrl = `${window.location.origin}/compare?products=${products.map(p => p.id).join(',')}`;
    navigator.clipboard.writeText(comparisonUrl);
    toast.success('Comparison link copied to clipboard');
  };

  const getAllFeatures = () => {
    const allFeatures = new Set<string>();
    products.forEach(product => {
      product.features.forEach(feature => allFeatures.add(feature));
    });
    return Array.from(allFeatures);
  };

  const hasFeature = (product: Product, feature: string) => {
    return product.features.includes(feature);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-7xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-horizop-navy">Product Comparison</h1>
          <div className="flex items-center space-x-2">
            <Select onValueChange={(value) => exportComparison(value as 'pdf' | 'excel')}>
              <SelectTrigger className="w-32">
                <Download className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Export" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pdf">
                  <div className="flex items-center">
                    <FileText className="mr-2 h-4 w-4" />
                    PDF
                  </div>
                </SelectItem>
                <SelectItem value="excel">
                  <div className="flex items-center">
                    <Table className="mr-2 h-4 w-4" />
                    Excel
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={shareComparison} variant="outline" size="sm">
              <Share2 className="mr-2 h-4 w-4" />
              Share
            </Button>
            <Button onClick={onClose} variant="ghost" size="sm">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {products.length === 0 ? (
          <div className="text-center py-12">
            <h3 className="text-lg font-semibold text-gray-600 mb-4">No products to compare</h3>
            <p className="text-gray-500">Add products to start comparing</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Product Headers */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {products.map((product) => (
                <Card key={product.id} className="relative">
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                      <Badge variant="secondary" className="text-xs">
                        {product.tag}
                      </Badge>
                      <Button
                        onClick={onClose}
                        variant="ghost"
                        size="sm"
                        className="h-6 w-6 p-0"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                    <CardTitle className="text-sm font-semibold line-clamp-2">
                      {product.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-32 object-cover rounded-lg mb-3"
                    />
                    <div className="space-y-2">
                      <p className="text-lg font-bold text-horizop-gold">
                        ${product.price.toFixed(2)}
                      </p>
                      <Button
                        onClick={() => addToCartFromComparison(product)}
                        size="sm"
                        className="w-full bg-horizop-gold text-horizop-navy hover:bg-horizop-gold/90"
                      >
                        <ShoppingCart className="mr-2 h-3 w-3" />
                        Add to Cart
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Features Comparison */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-horizop-navy">Features Comparison</h3>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-3 font-semibold text-horizop-navy">Features</th>
                      {products.map((product) => (
                        <th key={product.id} className="text-center p-3 font-semibold text-horizop-navy">
                          {product.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {getAllFeatures().map((feature) => (
                      <tr key={feature} className="border-b hover:bg-gray-50">
                        <td className="p-3 font-medium text-gray-700">{feature}</td>
                        {products.map((product) => (
                          <td key={product.id} className="text-center p-3">
                            {hasFeature(product, feature) ? (
                              <Check className="h-5 w-5 text-green-500 mx-auto" />
                            ) : (
                              <Minus className="h-5 w-5 text-gray-300 mx-auto" />
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Specifications Comparison */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-horizop-navy">Specifications</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {products.map((product) => (
                  <Card key={product.id}>
                    <CardHeader>
                      <CardTitle className="text-sm">{product.name}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div>
                        <span className="text-xs text-gray-500">Type:</span>
                        <p className="text-sm font-medium">{product.productType}</p>
                      </div>
                      <div>
                        <span className="text-xs text-gray-500">Category:</span>
                        <p className="text-sm font-medium">{product.tag}</p>
                      </div>
                      <div>
                        <span className="text-xs text-gray-500">Price:</span>
                        <p className="text-sm font-medium text-horizop-gold">
                          ${product.price.toFixed(2)}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Summary */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-lg font-semibold text-horizop-navy mb-3">Comparison Summary</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {products.map((product) => (
                  <div key={product.id} className="text-center">
                    <h4 className="font-semibold text-sm mb-2">{product.name}</h4>
                    <p className="text-xs text-gray-600">
                      {product.features.length} features • ${product.price.toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductComparison; 