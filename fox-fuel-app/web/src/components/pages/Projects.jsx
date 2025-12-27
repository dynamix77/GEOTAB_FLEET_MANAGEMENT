import { useEffect, useState } from 'react';
import api from '../../services/api';

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await api.get('/projects');
        setProjects(response.data);
      } catch (error) {
        console.error('Error fetching projects:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div>
      </div>
    );
  }

  const totalEstimated = projects.reduce((sum, p) => sum + parseFloat(p.estimated_cost || 0), 0);
  const plannedProjects = projects.filter(p => p.status === 'planned');

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Capital Projects</h1>
        <p className="text-gray-600 mt-1">Spring 2026 Fleet Investment Plan</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-6 mb-8">
        <SummaryCard
          title="Total Projects"
          value={projects.length}
          icon="📋"
        />
        <SummaryCard
          title="Planned"
          value={plannedProjects.length}
          icon="📅"
        />
        <SummaryCard
          title="Total Investment"
          value={`$${(totalEstimated / 1000).toFixed(0)}K`}
          icon="💰"
        />
        <SummaryCard
          title="Target Quarter"
          value="Q2 2026"
          icon="🎯"
        />
      </div>

      {/* Projects List */}
      <div className="space-y-6">
        {projects.map(project => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>

      {/* Timeline */}
      <div className="mt-12 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">2026 Capital Timeline</h2>
        <div className="relative">
          <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gray-200"></div>

          {projects.map((project, index) => (
            <div key={project.id} className="relative flex items-start gap-6 pb-8">
              <div className={`w-16 h-16 rounded-full flex items-center justify-center text-white font-bold z-10 ${
                project.status === 'completed' ? 'bg-green-500' :
                project.status === 'in_progress' ? 'bg-yellow-500' : 'bg-blue-500'
              }`}>
                {project.project_type === 'trailer_replacement' ? '📦' : '🚛'}
              </div>
              <div className="flex-1 bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold text-lg text-gray-900">{project.name}</h3>
                  <span className="text-orange-600 font-bold text-lg">
                    ${(parseFloat(project.estimated_cost) / 1000).toFixed(0)}K
                  </span>
                </div>
                <p className="text-gray-600 mb-2">{project.description}</p>
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-gray-500">
                    <strong>Target:</strong> {project.planned_quarter}
                  </span>
                  <span className="text-gray-500">
                    <strong>Type:</strong> {project.project_type.replace('_', ' ')}
                  </span>
                  {project.vehicle && (
                    <span className="text-gray-500">
                      <strong>Vehicle:</strong> {project.vehicle.number}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Budget Summary */}
      <div className="mt-8 bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl shadow-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold mb-2">2026 Capital Budget Summary</h3>
            <ul className="space-y-1 text-orange-100">
              {projects.map(p => (
                <li key={p.id} className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-white"></span>
                  {p.name}: ${(parseFloat(p.estimated_cost) / 1000).toFixed(0)}K
                </li>
              ))}
            </ul>
          </div>
          <div className="text-right">
            <p className="text-orange-100 text-sm">Total Planned Investment</p>
            <p className="text-5xl font-bold">${(totalEstimated / 1000).toFixed(0)}K</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ title, value, icon }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center gap-4">
        <span className="text-3xl">{icon}</span>
        <div>
          <p className="text-gray-600 text-sm">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
      </div>
    </div>
  );
}

function ProjectCard({ project }) {
  const statusColors = {
    planned: 'bg-blue-100 text-blue-800',
    in_progress: 'bg-yellow-100 text-yellow-800',
    completed: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
  };

  const typeIcons = {
    trailer_replacement: '📦',
    chassis_swap: '🚛',
    engine_overhaul: '🔧',
    other: '🔨',
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-4">
            <span className="text-4xl">{typeIcons[project.project_type] || '📋'}</span>
            <div>
              <h3 className="text-xl font-bold text-gray-900">{project.name}</h3>
              {project.vehicle && (
                <p className="text-gray-600">
                  Vehicle: {project.vehicle.number} ({project.vehicle.year} {project.vehicle.make})
                </p>
              )}
            </div>
          </div>
          <span className={`px-3 py-1 rounded-full text-sm font-semibold capitalize ${statusColors[project.status]}`}>
            {project.status.replace('_', ' ')}
          </span>
        </div>

        <p className="text-gray-700 mb-6">{project.description}</p>

        <div className="grid grid-cols-4 gap-6">
          <div>
            <p className="text-gray-500 text-sm">Project Type</p>
            <p className="font-semibold text-gray-900 capitalize">{project.project_type.replace('_', ' ')}</p>
          </div>
          <div>
            <p className="text-gray-500 text-sm">Target Quarter</p>
            <p className="font-semibold text-gray-900">{project.planned_quarter}</p>
          </div>
          <div>
            <p className="text-gray-500 text-sm">Estimated Cost</p>
            <p className="font-semibold text-orange-600 text-lg">
              ${(parseFloat(project.estimated_cost) / 1000).toFixed(0)}K
            </p>
          </div>
          <div>
            <p className="text-gray-500 text-sm">Actual Cost</p>
            <p className="font-semibold text-gray-900">
              {project.actual_cost ? `$${(parseFloat(project.actual_cost) / 1000).toFixed(0)}K` : 'TBD'}
            </p>
          </div>
        </div>
      </div>

      {/* Progress Bar for non-completed projects */}
      {project.status !== 'completed' && (
        <div className="bg-gray-50 px-6 py-4 border-t border-gray-100">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-gray-600">Project Progress</span>
            <span className="text-gray-600">
              {project.status === 'planned' ? '0%' : project.status === 'in_progress' ? '50%' : '100%'}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full ${
                project.status === 'planned' ? 'bg-blue-500 w-0' :
                project.status === 'in_progress' ? 'bg-yellow-500 w-1/2' : 'bg-green-500 w-full'
              }`}
            />
          </div>
        </div>
      )}
    </div>
  );
}
