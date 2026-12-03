export const designSystemBasePath = '/base/current';
export const designSystemAdoptionPath = '/reports/component-adoption';

export const designSystemGatewayApi = {
  paths: {
    [designSystemBasePath]: { get: {
      operationId: 'get_design_system_base',
      summary: 'Read Design system 1’s current published base stylesheet',
      description: 'Includes the live stylesheet, published version and content hash.',
    } },
    [designSystemAdoptionPath]: { get: {
      operationId: 'get_design_system_adoption',
      summary: 'Read the studio owner’s component adoption snapshot',
      description: 'Reports checked source adoption from the same snapshot as the Design system 1 dashboard.',
    } },
  },
} as const;
