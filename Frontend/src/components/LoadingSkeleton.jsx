import React from 'react';

export const PropertyCardSkeleton = ({ horizontal = false }) => {
  if (horizontal) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden animate-pulse flex flex-col md:flex-row">
        <div className="w-full md:w-64 h-48 md:h-auto bg-slate-200/40 shrink-0" />
        <div className="p-5 flex-1 space-y-3">
          <div className="h-5 bg-slate-200/40 rounded w-1/3" />
          <div className="h-4 bg-slate-200/40 rounded w-3/4" />
          <div className="h-3 bg-slate-200/40 rounded w-1/2" />
          <div className="flex gap-4 pt-3 border-t border-slate-200">
            <div className="h-4 bg-slate-200/40 rounded w-14" />
            <div className="h-4 bg-slate-200/40 rounded w-14" />
            <div className="h-4 bg-slate-200/40 rounded w-14" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden animate-pulse">
      <div className="h-48 bg-slate-200/40" />
      <div className="p-4 space-y-3">
        <div className="h-6 bg-slate-200/40 rounded w-1/3" />
        <div className="h-4 bg-slate-200/40 rounded w-3/4" />
        <div className="h-3 bg-slate-200/40 rounded w-1/2" />
        <div className="flex gap-4 pt-3 border-t border-slate-200">
          <div className="h-4 bg-slate-200/40 rounded w-12" />
          <div className="h-4 bg-slate-200/40 rounded w-12" />
          <div className="h-4 bg-slate-200/40 rounded w-12" />
        </div>
      </div>
    </div>
  );
};

export const PropertyDetailsSkeleton = () => (
  <div className="min-h-screen bg-slate-50">
    <div className="pt-28 pb-20 max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
      <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_0.9fr] gap-10">
        <section className="space-y-6">
          <div className="w-full h-[420px] bg-slate-200/40 rounded-[2rem] animate-pulse" />
          <div className="bg-white border border-slate-200 p-8 rounded-[2rem] space-y-6 animate-pulse">
            <div className="h-8 bg-slate-200/40 rounded w-1/3" />
            <div className="h-12 bg-slate-200/40 rounded w-2/3" />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-20 bg-slate-200/40 rounded-2xl" />
              ))}
            </div>
            <div className="h-32 bg-slate-200/40 rounded-2xl" />
          </div>
        </section>
        <aside className="bg-white border border-slate-200 p-8 rounded-[2rem] h-fit space-y-6 animate-pulse">
          <div className="h-8 bg-slate-200/40 rounded w-1/2" />
          <div className="h-20 bg-slate-200/40 rounded-2xl" />
          <div className="h-12 bg-slate-200/40 rounded-xl" />
          <div className="h-12 bg-slate-200/40 rounded-xl" />
        </aside>
      </div>
    </div>
  </div>
);

export const ProfileSkeleton = () => (
  <div className="min-h-screen bg-slate-50">
    <div className="pt-32 pb-20 max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
      <div className="flex flex-col lg:flex-row gap-12">
        <aside className="lg:w-80 shrink-0">
          <div className="bg-white border border-slate-200 p-8 rounded-3xl space-y-6 animate-pulse">
            <div className="w-32 h-32 mx-auto bg-slate-200/40 rounded-2xl" />
            <div className="h-6 bg-slate-200/40 rounded w-3/4 mx-auto" />
            <div className="h-4 bg-slate-200/40 rounded w-1/2 mx-auto" />
            <div className="space-y-4 pt-8">
              <div className="h-4 bg-slate-200/40 rounded w-full" />
              <div className="h-4 bg-slate-200/40 rounded w-full" />
              <div className="h-4 bg-slate-200/40 rounded w-full" />
            </div>
          </div>
        </aside>
        <div className="flex-1 space-y-6">
          <div className="h-10 bg-slate-200/40 rounded w-1/3" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[...Array(4)].map((_, i) => (
              <PropertyCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    </div>
  </div>
);

export const ChatSkeleton = () => (
  <div className="flex h-screen bg-slate-50 animate-pulse">
    <div className="w-80 border-r border-slate-200 p-4 space-y-4">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="flex items-center gap-3">
          <div className="w-12 h-12 bg-slate-200/40 rounded-full" />
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-slate-200/40 rounded w-1/2" />
            <div className="h-3 bg-slate-200/40 rounded w-3/4" />
          </div>
        </div>
      ))}
    </div>
    <div className="flex-1 flex flex-col p-6 space-y-6">
      <div className="h-16 bg-slate-200/40 rounded-2xl w-full" />
      <div className="flex-1 space-y-4">
        <div className="h-20 bg-slate-200/40 rounded-2xl w-1/3" />
        <div className="h-20 bg-slate-200/40 rounded-2xl w-1/3 ml-auto" />
        <div className="h-20 bg-slate-200/40 rounded-2xl w-1/2" />
      </div>
      <div className="h-12 bg-slate-200/40 rounded-xl w-full" />
    </div>
  </div>
);

export const SearchFiltersSkeleton = ({ horizontal = false }) => (
  <PropertyCardSkeleton horizontal={horizontal} />
);

// Default export used by pages that render a generic loading placeholder.
// Kept as a wrapper to avoid breaking existing named exports.
const LoadingSkeleton = ({ horizontal = false }) => (
  <PropertyCardSkeleton horizontal={horizontal} />
);

export default LoadingSkeleton;

