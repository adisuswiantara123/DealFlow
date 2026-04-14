/**
 * DealFlow - CRM & Sales Pipeline Management
 * Developed by Adi Suswiantara
 * 
 * "Code with heart, build with logic."
 */

'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Deal, DealStatus, PipelineData } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { Building2, User, GripVertical } from 'lucide-react';
import toast from 'react-hot-toast';

// Atur kolom-kolom pipeline yang bakal muncul
const COLUMNS: { key: DealStatus; label: string; className: string }[] = [
  { key: 'LEAD', label: 'Prospek Awal', className: 'lead' },
  { key: 'CONTACTED', label: 'Lanjut Kontak', className: 'contacted' },
  { key: 'NEGOTIATION', label: 'Nego-nego', className: 'negotiation' },
  { key: 'WON', label: 'Deal! (Won)', className: 'won' },
  { key: 'LOST', label: 'Gagal (Lost)', className: 'lost' },
];

export default function PipelinePage() {
  // State buat nyimpen data pipeline yang dikelompokkin bedasarkan status
  const [pipeline, setPipeline] = useState<PipelineData>({
    LEAD: [], CONTACTED: [], NEGOTIATION: [], WON: [], LOST: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPipeline();
  }, []);

  // Fungsi buat ambil data pipeline dari API
  const loadPipeline = async () => {
    try {
      const res = await api.get('/deals/pipeline');
      setPipeline(res.data);
    } catch {
      toast.error('Gagal narik data pipeline nih');
    } finally {
      setLoading(false);
    }
  };

  // Handler pas ada kartu yang digeser (drag & drop)
  const handleDragEnd = async (result: DropResult) => {
    const { source, destination, draggableId } = result;

    // Kalo dilepas di luar kolom atau di posisi yang sama, abaikan aja
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const sourceStatus = source.droppableId as DealStatus;
    const destStatus = destination.droppableId as DealStatus;

    // Update tampilan secara instan (optimistic update) biar kerasa smooth
    const newPipeline = { ...pipeline };
    const sourceCards = [...newPipeline[sourceStatus]];
    const [movedCard] = sourceCards.splice(source.index, 1);
    const updatedCard = { ...movedCard, status: destStatus };

    newPipeline[sourceStatus] = sourceCards;
    
    const destCards = [...newPipeline[destStatus]];
    destCards.splice(destination.index, 0, updatedCard);
    newPipeline[destStatus] = destCards;

    setPipeline(newPipeline);

    // Kalo statusnya berubah, update juga ke database biar sip
    if (sourceStatus !== destStatus) {
      try {
        await api.patch(`/deals/${draggableId}/status`, { status: destStatus });
        toast.success(`Deal sukses dipindah ke ${destStatus}`);
      } catch {
        // Kalo gagal update DB, balikin ke kondisi awal biar datanya gak ngaco
        toast.error('Waduh, gagal update status di server. Balikin lagi deh.');
        loadPipeline();
      }
    }
  };

  // Hitung total nilai deal dalam satu kolom
  const getColumnTotal = (deals: Deal[]) => {
    return deals.reduce((sum, d) => sum + d.amount, 0);
  };

  // Tampilan loading skeleton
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
              {/* Header Kolom: Nama & Total Nilai */}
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

              {/* Area buat naro kartu deal (droppable) */}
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
                              {deal.company?.name || 'Tanpa Perusahaan'}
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
                    {/* Tampilan kalo kolom-nya zonk (kosong) */}
                    {deals.length === 0 && (
                      <div style={{
                        textAlign: 'center',
                        padding: '32px 16px',
                        color: 'var(--slate-400)',
                        fontSize: 13,
                        border: '2px dashed var(--slate-200)',
                        borderRadius: 'var(--radius-md)',
                      }}>
                        Tarik deal ke sini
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

