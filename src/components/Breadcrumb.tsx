import { Link } from 'react-router-dom';
import { ChevronRight, Home, ShoppingBag, Box, Tag, Star } from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  path?: string;
  icon?: 'home' | 'products' | 'product' | 'category' | 'theme';
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

const iconMap = {
  home: Home,
  products: ShoppingBag,
  product: Box,
  category: Tag,
  theme: Star,
};

export function Breadcrumb({ items }: BreadcrumbProps) {
  return (
    <nav className="flex items-center text-sm mb-6 animate-fade-in overflow-x-auto pb-2 scrollbar-hide">
      <ol className="flex items-center space-x-1 min-w-max">
        <li>
          <Link
            to="/"
            className="flex items-center gap-1.5 text-gray-500 hover:text-red-600 transition-all duration-300 group px-2 py-1.5 rounded-lg hover:bg-red-50"
          >
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-red-100 to-red-50 flex items-center justify-center group-hover:from-red-200 group-hover:to-red-100 transition-all">
              <Home className="w-3.5 h-3.5 text-red-600" />
            </div>
            <span className="font-medium hidden sm:inline">Home</span>
          </Link>
        </li>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          const Icon = item.icon ? iconMap[item.icon] : null;

          return (
            <li key={index} className="flex items-center">
              <ChevronRight className="w-4 h-4 text-gray-300 mx-1 flex-shrink-0" />
              {item.path && !isLast ? (
                <Link
                  to={item.path}
                  className="flex items-center gap-1.5 text-gray-500 hover:text-red-600 transition-all duration-300 group px-2 py-1.5 rounded-lg hover:bg-red-50"
                >
                  {Icon && (
                    <div className="w-6 h-6 rounded-md bg-gradient-to-br from-gray-100 to-gray-50 flex items-center justify-center group-hover:from-red-100 group-hover:to-red-50 transition-all">
                      <Icon className="w-3.5 h-3.5 text-gray-500 group-hover:text-red-600 transition-colors" />
                    </div>
                  )}
                  <span className="font-medium max-w-[150px] truncate">{item.label}</span>
                </Link>
              ) : (
                <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-br from-red-50 to-red-100/50 border border-red-100">
                  {Icon && (
                    <div className="w-6 h-6 rounded-md bg-white flex items-center justify-center shadow-sm">
                      <Icon className="w-3.5 h-3.5 text-red-600" />
                    </div>
                  )}
                  <span className="text-gray-900 font-semibold max-w-[200px] truncate">{item.label}</span>
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
