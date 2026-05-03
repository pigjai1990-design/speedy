import React from 'react';
import { Helmet } from 'react-helmet-async';

const SEO = ({ title, description, keywords, image, url, type = 'website' }) => {
  const siteUrl = process.env.REACT_APP_SITE_URL || 'https://speedy-mallss.com';
  const fullUrl = url ? `${siteUrl}${url}` : siteUrl;

  return (
    <Helmet>
      <title>{title ? `${title} | SPEEDY-MALLS` : 'SPEEDY-MALLS - Global Cigarettes, Speedy Delivery'}</title>
      <meta name="description" content={description || 'Premium cigarettes delivered globally. Wide selection, secure payment, fast shipping.'} />
      <meta name="keywords" content={keywords || 'cigarettes, tobacco, cigars, buy cigarettes online, speedy delivery'} />

      {/* Open Graph */}
      <meta property="og:type" content={type} />
      <meta property="og:title" content={title || 'SPEEDY-MALLS'} />
      <meta property="og:description" content={description || 'Premium cigarettes delivered globally'} />
      <meta property="og:url" content={fullUrl} />
      <meta property="og:image" content={image || `${siteUrl}/og-image.jpg`} />
      <meta property="og:site_name" content="SPEEDY-MALLS" />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title || 'SPEEDY-MALLS'} />
      <meta name="twitter:description" content={description || 'Premium cigarettes delivered globally'} />
      <meta name="twitter:image" content={image || `${siteUrl}/og-image.jpg`} />

      {/* Canonical */}
      <link rel="canonical" href={fullUrl} />
    </Helmet>
  );
};

export default SEO;
