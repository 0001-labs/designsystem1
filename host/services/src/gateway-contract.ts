export const designSystemBasePath = '/base/current';
export const designSystemLivePath = '/live';

export const designSystemGatewayApi = {
  paths: {
    [designSystemBasePath]: { get: {
      operationId: 'get_design_system_base',
      summary: 'Read Design system 1’s current published base stylesheet',
      description: 'Includes the live stylesheet, published version and content hash.',
    } },
    [designSystemLivePath]: { get: {
      operationId: 'get_design_system_live',
      summary: 'Read which sites run Design system 1 and how far behind they are',
      description: 'Lists each reporting site with its running versions, releases behind the latest, page count, components in use and when it was last seen.',
    } },
  },
} as const;
