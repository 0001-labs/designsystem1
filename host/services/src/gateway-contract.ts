export const designSystemBasePath = '/base/current';

export const designSystemGatewayApi = {
  paths: {
    [designSystemBasePath]: { get: {
      operationId: 'get_design_system_base',
      summary: 'Read Design system 1’s current published base stylesheet',
      description: 'Includes the live stylesheet, published version and content hash.',
    } },
  },
} as const;
