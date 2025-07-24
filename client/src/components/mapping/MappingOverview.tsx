import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Building, MapPin, Users, Briefcase } from 'lucide-react';
import { useActivityMapping } from '../../hooks/useRealisticKpis';

interface MappingOverviewProps {
  selectedBU?: string;
  onBUSelect?: (bu: string) => void;
}

export function MappingOverview({ selectedBU, onBUSelect }: MappingOverviewProps) {
  const { data: mappingData, isLoading } = useActivityMapping();

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <MapPin className="h-5 w-5" />
            <span>Mapping d'Activité</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!mappingData) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Vue d'ensemble */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <MapPin className="h-5 w-5 text-blue-600" />
            <span>Vue d'Ensemble</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{mappingData.totalJobcodes}</div>
              <div className="text-sm text-gray-600">Jobcodes Actifs</div>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{mappingData.operations.length}</div>
              <div className="text-sm text-gray-600">Opérations</div>
            </div>
          </div>
          
          <div className="space-y-2">
            <h4 className="font-medium text-gray-800">BU Disponibles</h4>
            <div className="flex flex-wrap gap-2">
              {mappingData.mapping_summary.by_bu.map((bu: any) => (
                <Badge 
                  key={bu.bu}
                  variant={selectedBU === bu.bu ? "default" : "secondary"}
                  className="cursor-pointer hover:bg-blue-100"
                  onClick={() => onBUSelect?.(bu.bu)}
                >
                  <Building className="h-3 w-3 mr-1" />
                  {bu.bu} ({bu.count})
                </Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Détail BU sélectionnée */}
      {selectedBU && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Building className="h-5 w-5 text-green-600" />
              <span>BU {selectedBU}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {mappingData.bus
              .filter((bu: any) => bu.name === selectedBU)
              .map((bu: any) => (
                <div key={bu.name} className="space-y-4">
                  {/* KPIs BU */}
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">CA Mensuel</span>
                      <span className="font-medium">
                        {(bu.kpis.finance.ca_mensuel / 1000000).toFixed(1)}M€
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Effectif</span>
                      <span className="font-medium">{bu.kpis.rh.headcount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Marge</span>
                      <span className="font-medium">{bu.kpis.finance.margin_rate}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Satisfaction</span>
                      <span className="font-medium">{bu.kpis.qualite.customer_satisfaction}/5</span>
                    </div>
                  </div>

                  {/* Jobcodes */}
                  <div>
                    <h5 className="font-medium text-gray-800 mb-2 flex items-center">
                      <Briefcase className="h-4 w-4 mr-1" />
                      Jobcodes ({bu.jobcodes.length})
                    </h5>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {bu.jobcodes.map((jobcode: any) => (
                        <div key={jobcode.jobcode} className="p-2 bg-gray-50 rounded text-xs">
                          <div className="flex justify-between items-start">
                            <div>
                              <div className="font-medium text-gray-800">{jobcode.jobcode}</div>
                              <div className="text-gray-600">{jobcode.jobcode_lib}</div>
                            </div>
                            <div className="text-right">
                              <Badge variant="outline" className="text-xs">
                                {jobcode.secteur}
                              </Badge>
                              <div className="text-gray-500 mt-1">{jobcode.type_facturation}</div>
                            </div>
                          </div>
                          <div className="text-blue-600 mt-1">{jobcode.operation}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Secteurs */}
                  <div>
                    <h5 className="font-medium text-gray-800 mb-2 flex items-center">
                      <Users className="h-4 w-4 mr-1" />
                      Secteurs d'Activité
                    </h5>
                    <div className="flex flex-wrap gap-1">
                      {Array.from(new Set(bu.jobcodes.map((j: any) => j.secteur))).map((secteur: any) => (
                        <Badge key={secteur} variant="secondary" className="text-xs">
                          {secteur}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}