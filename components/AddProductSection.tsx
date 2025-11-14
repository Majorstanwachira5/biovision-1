import { useState } from 'react';
import { CheckCircleIcon, DocumentIcon, PhotoIcon } from '@heroicons/react/24/outline';
import { components, typography, utils } from '@/lib/design-system';

const AddProductSection = () => {  // Changed type of activeTag to string | null
  const [activeTags, setActiveTags] = useState<string[]>([]);
  const tags = ["Healthy", "Low fat", "Vegetarian", "Kid foods", "Vitamins", "Bread", "Meat", "Snacks", "Tiffin", "Lunch", "Dinner", "Breakfast", "Fruit"];

  const handleTagClick = (tag: string) => {
    setActiveTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  return (
    <div className={utils.cn(components.card, 'max-w-4xl mx-auto')}>
      {/* Header */}
      <div className="mb-8">
        <h2 className={typography.h2}>Add Product</h2>
        <p className={utils.cn(typography.bodyLarge, typography.subtitle)}>Add, edit, and manage products here.</p>
      </div>

      {/* Product Title Input */}
      <div className="mb-8">
        <input
          type="text"
          placeholder="Title goes here"
          className={components.input}
        />
      </div>

      {/* Tags Section */}
      <div className="mb-8">
        <label className={utils.cn(typography.label, 'mb-2')}>Choose Tags</label>
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <button
              key={tag}
              className={utils.cn(
                'px-4 py-2 rounded-full font-medium transition-colors',
                activeTags.includes(tag)
                  ? 'bg-green-500 text-white'
                  : 'bg-gray-100 text-gray-700'
              )}
              onClick={() => handleTagClick(tag)}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Description Box */}
      <div className="mb-8">
        <label className={utils.cn(typography.label, 'mb-2')}>Write a brief description</label>
        <textarea
          rows={4}
          className={components.input}
        />
      </div>

      {/* Certifications Section */}
      <div className="mb-8">
        <CollapsibleCard
          icon={<DocumentIcon className="h-5 w-5 text-green-500" />}
          title="Choose Certifications"
          subtext="Select and manage product certifications">
          {/* Add your certifications selection UI here */}
          <div>Certifications content goes here.</div>
        </CollapsibleCard>
      </div>

      {/* Upload Images Section */}
      <div className="mb-8">
        <CollapsibleCard
          icon={<PhotoIcon className="h-5 w-5 text-green-500" />}
          title="Upload images"
          subtext="Select and upload the images of your choice"
        >
          <div>Image upload content goes here.</div>
        </CollapsibleCard>
      </div>

      {/* Submit Button */}
      <div className="mt-10">
        <button className="w-full bg-green-800 text-white font-bold py-4 rounded-lg hover:bg-green-700 transition-colors text-lg">
          Submit Product
        </button>
      </div>
    </div>
  );
};

const CollapsibleCard = ({ icon, title, subtext, children }: { icon: React.ReactNode, title: string, subtext: string, children: React.ReactNode }) => {
  const [isOpen, setIsOpen] = useState(false);

  return ( // Using design system tokens for consistent card styling
    <div className={utils.cn(components.cardCompact, 'bg-white')}>
      <button
        className="flex items-center justify-between w-full"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center">
          {icon}
          <div className="ml-3">
            <h3 className={typography.h4}>{title}</h3>
            {subtext && <p className={typography.caption}>{subtext}</p>}
          </div>
        </div>
        <CheckCircleIcon className={utils.cn('h-6 w-6 text-green-500 transition-transform', isOpen && 'rotate-180')} />
      </button>
      {isOpen && <div className="p-4">{children}</div>}
    </div>
  );
};

export default AddProductSection;