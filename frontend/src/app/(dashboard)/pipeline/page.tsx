'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Deal, DealStatus, PipelineData } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { Building2, User, GripVertical } from 'lucide-react';
import toast from 'react-hot-toast';

const COLUMNS: { key: DealStatus; label: string; className: string }[] = [
  { key: 'LEAD', label: 'Lead', className: 'lead' },
  { key: 'CONTACTED', label: 'Contacted', className: 'contacted' },
  { key: 'NEGOTIATION', label: 'Negotiation', className: 'negotiation' },
  { key: 'WON', label: 'Won', className: 'won' },
  { key: 'LOST', label: 'Lost', className: 'lost' },
];

export default function PipelinePage() {
  const [pipeline, setPipeline] = useState<PipelineData>({
    LEAD: [], CONTACTED: [], NEGOTIATION: [], WON: [], LOST: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPipeline();
  }, []);

  const loadPipeline = async () => {
    try {
      const res = await api.get('/deals/pipeline');
      setPipeline(res.data);
    } catch {
      toast.error('Gagal memuat data pipeline');
    } finally {
      setLoading(false);
    }
  };

  const handleDragEnd = async (result: DropResult) => {
    const { source, destination, draggableId } = result;

    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const sourceStatus = source.droppableId as DealStatus;
    const destStatus = destination.droppableId as DealStatus;

    // Optimistic update
    const newPipeline = { ...pipeline };
    const sourceCards = [...newPipeline[sourceStatus]];
    const [movedCard] = sourceCards.splice(source.index, 1);
    const updatedCard = { ...movedCard, status: destStatus };

    newPipeline[sourceStatus] = sourceCards;
    
    const destCards = [...newPipeline[destStatus]];
    destCards.splice(destination.index, 0, updatedCard);
    newPipeline[destStatus] = destCards;

    setPipeline(newPipeline);

    // Update in database
    if (sourceStatus !== destStatus) {
      try {
        await api.patch(`/deals/${draggableId}/status`, { status: destStatus });
        toast.success(`Deal dipindahkan ke ${destStatus.charAt(0) + destStatus.slice(1).toLowerCase()}`);
      } catch {
        // Revert on error
        toast.error('Gagal memperbarui status deal');
        loadPipeline();
      }
    }
  };

  const getColumnTotal = (deals: Deal[]) => {
    return deals.reduce((sum, d) => sum + d.amount, 0);
  };

  if (loading) {
    return (
      <div className="pipeline-board">
        {COLUMNS.map((col) => (
          <div key={col.key} className={`pipeline-column ${col.className}`}>
            <div className="pipeline-column-header">
              <span className="pipeline-column-title">{col.label}</span>
            </div>
            <div className="pipeline-cards">
              {[1, 2, 3].map((i) => (
                <div key={i} className="skeleton" style={{ height: 100, marginBottom: 8 }}></div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="pipeline-board">
        {COLUMNS.map((col) => {
          const deals = pipeline[col.key] || [];
          return (
            <div key={col.key} className={`pipeline-column ${col.className}`}>
              <div className="pipeline-column-header">
                <div className="pipeline-column-info">
                  <div className="pipeline-column-title">
                    {col.label}
                    <span className="pipeline-count">{deals.length}</span>
                  </div>
                  <div className="pipeline-column-amount">
                    {formatCurrency(getColumnTotal(deals))}
                  </div>
                </div>
              </div>

              <Droppable droppableId={col.key}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`pipeline-cards ${snapshot.isDraggingOver ? 'dragging-over' : ''}`}
                  >
                    {deals.map((deal, index) => (
                      <Draggable key={deal.id} draggableId={deal.id} index={index}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className={`pipeline-card ${snapshot.isDragging ? 'dragging' : ''}`}
                          >
                            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                              <div className="pipeline-card-title">{deal.title}</div>
                              <GripVertical size={14} style={{ color: 'var(--slate-300)', flexShrink: 0, marginTop: 2 }} />
                            </div>
                            <div className="pipeline-card-company">
                              <Building2 size={12} />
                              {deal.company?.name}
                            </div>
                            {deal.contact && (
                              <div className="pipeline-card-contact">
                                <User size={11} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 4 }} />
                                {deal.contact.name}
                              </div>
                            )}
                            <div className="pipeline-card-amount">{formatCurrency(deal.amount)}</div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                    {deals.length === 0 && (
                      <div style={{
                        textAlign: 'center',
                        padding: '32px 16px',
                        color: 'var(--slate-400)',
                        fontSize: 13,
                        border: '2px dashed var(--slate-200)',
                        borderRadius: 'var(--radius-md)',
                      }}>
                        Drop deal di sini
                      </div>
                    )}
                  </div>
                )}
              </Droppable>
            </div>
          );
        })}
      </div>
    </DragDropContext>
  );
}
