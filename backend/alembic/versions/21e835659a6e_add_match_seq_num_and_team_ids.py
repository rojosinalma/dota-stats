"""add_match_seq_num_and_team_ids

Revision ID: 21e835659a6e
Revises: 002
Create Date: 2025-10-27 14:03:50.896710

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '21e835659a6e'
down_revision = '002'
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Add new columns to matches table
    op.add_column('matches', sa.Column('match_seq_num', sa.BigInteger(), nullable=True))
    op.add_column('matches', sa.Column('radiant_team_id', sa.Integer(), nullable=True))
    op.add_column('matches', sa.Column('dire_team_id', sa.Integer(), nullable=True))

    # Add index for match_seq_num
    op.create_index(op.f('ix_matches_match_seq_num'), 'matches', ['match_seq_num'], unique=False)


def downgrade() -> None:
    # Drop index
    op.drop_index(op.f('ix_matches_match_seq_num'), table_name='matches')

    # Drop columns
    op.drop_column('matches', 'dire_team_id')
    op.drop_column('matches', 'radiant_team_id')
    op.drop_column('matches', 'match_seq_num')
