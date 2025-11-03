
import React, { useState } from 'react';
import { Institution } from '../types';
import { BuildingIcon, BriefcaseIcon, HomeIcon } from './Icons';

interface InstitutionCardProps {
  institution: Institution;
}

const DetailItem: React.FC<{ icon: React.ReactNode; label: string; value: string }> = ({ icon, label, value }) => {
    const valueColor = value === 'Yes' ? 'text-green-400' : value === 'No' ? 'text-red-400' : 'text-amber-400';

    return (
        <div className="flex items-center space-x-2 text-sm">
            <div className="text-sky-400">{icon}</div>
            <span className="font-semibold text-slate-300">{label}:</span>
            <span className={valueColor}>{value}</span>
        </div>
    );
};


export const InstitutionCard: React.FC<InstitutionCardProps> = ({ institution }) => {
  const [logoError, setLogoError] = useState(false);

  const showFallbackLogo = !institution.logoUrl || logoError;

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg shadow-lg overflow-hidden my-2 max-w-2xl w-full transition-transform duration-300 hover:scale-105 hover:shadow-sky-900/50">
      <img
        className="w-full h-48 object-cover"
        src={institution.imageUrl || `https://picsum.photos/seed/${institution.institutionName}/800/400`}
        alt={`Campus of ${institution.institutionName}`}
        onError={(e) => { e.currentTarget.src = `https://picsum.photos/seed/${institution.institutionName}/800/400` }}
      />
      <div className="p-6">
        <div className="flex items-start gap-4 mb-4">
          <div className="flex-shrink-0">
            {showFallbackLogo ? (
              <div className="w-20 h-20 rounded-full bg-slate-700 flex items-center justify-center border-2 border-slate-600">
                <BuildingIcon className="w-10 h-10 text-slate-500" />
              </div>
            ) : (
              <img
                src={institution.logoUrl}
                alt={`${institution.institutionName} logo`}
                className="w-20 h-20 rounded-full object-contain bg-white p-1 border-2 border-slate-600"
                onError={() => setLogoError(true)}
              />
            )}
          </div>
          <div className="flex-grow">
            <h3 className="text-2xl font-bold text-sky-400 mb-2">{institution.institutionName}</h3>
            <p className="text-slate-400">{institution.description}</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
                <p className="font-semibold text-slate-300">District</p>
                <p className="text-slate-400">{institution.district}</p>
            </div>
            <div>
                <p className="font-semibold text-slate-300">Address</p>
                <p className="text-slate-400">{institution.address}</p>
            </div>
        </div>

        <div className="mb-4">
            <p className="font-semibold text-slate-300 mb-2">Specialties</p>
            <div className="flex flex-wrap gap-2">
                {institution.specialty.map((spec, index) => (
                    <span key={index} className="bg-sky-900/50 text-sky-300 text-xs font-medium px-2.5 py-1 rounded-full">{spec}</span>
                ))}
            </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-slate-700 pt-4">
            <DetailItem icon={<BuildingIcon />} label="Campus" value={institution.campus} />
            <DetailItem icon={<BriefcaseIcon />} label="Placements" value={institution.placements} />
            <DetailItem icon={<HomeIcon />} label="Hostel" value={institution.hostel} />
        </div>

        {institution.websiteUrl && (
            <div className="mt-6 text-center">
                <a href={institution.websiteUrl} target="_blank" rel="noopener noreferrer" className="inline-block bg-sky-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-sky-500 transition-colors duration-300">
                    Official Website
                </a>
            </div>
        )}

        {institution.notes && (
             <div className="mt-4 border-t border-slate-700 pt-4">
                <p className="font-semibold text-slate-300">Notes</p>
                <p className="text-slate-500 text-sm italic">{institution.notes}</p>
            </div>
        )}
      </div>
    </div>
  );
};