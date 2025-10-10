import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { apiService, NewsArticle, NewsComment } from '@/services/api';
import { generateMockNewsArticles } from '@/services/mock';
import { toast } from 'sonner';
import { 
  Newspaper, 
  Search, 
  Calendar, 
  Eye, 
  Heart, 
  MessageSquare,
  User,
  Tag,
  ArrowRight,
  Clock,
  TrendingUp,
  Star
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const NewsPage = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [featuredArticles, setFeaturedArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);
  const [comments, setComments] = useState<NewsComment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  const categories = [
    { value: 'all', label: 'All News' },
    { value: 'PRODUCTS', label: 'Products' },
    { value: 'EVENTS', label: 'Events' },
    { value: 'PARTNERSHIPS', label: 'Partnerships' },
    { value: 'UPDATES', label: 'Updates' },
    { value: 'TECHNICAL', label: 'Technical' },
    { value: 'SUSTAINABILITY', label: 'Sustainability' },
    { value: 'MARKET', label: 'Market' }
  ];

  useEffect(() => {
    loadNewsData();
  }, []);

  const loadNewsData = async () => {
    try {
      setLoading(true);
      console.log('Loading news data...');
      const [articlesData, featuredData] = await Promise.all([
        apiService.getAllNewsArticles(),
        apiService.getFeaturedArticles()
      ]);
      console.log('API Response - Articles:', articlesData);
      console.log('API Response - Featured:', featuredData);
      setArticles(articlesData);
      setFeaturedArticles(featuredData);
    } catch (error) {
      console.error('Failed to load news:', error);
      console.log('Falling back to mock data...');
      toast.error('Failed to load news articles - showing sample content');
      
      // Fallback to mock data
      const mockArticles = generateMockNewsArticles(8);
      const mockFeatured = mockArticles.filter(article => article.isFeatured);
      setArticles(mockArticles);
      setFeaturedArticles(mockFeatured);
    } finally {
      setLoading(false);
    }
  };

  const loadArticleComments = async (articleId: number) => {
    try {
      const commentsData = await apiService.getArticleComments(articleId);
      setComments(commentsData);
    } catch (error) {
      console.error('Failed to load comments:', error);
    }
  };

  const handleArticleClick = async (article: NewsArticle) => {
    setSelectedArticle(article);
    await loadArticleComments(article.id!);
  };

  const handleLikeArticle = async (articleId: number) => {
    try {
      await apiService.likeArticle(articleId);
      // Update local state
      setArticles(prev => prev.map(article => 
        article.id === articleId 
          ? { ...article, likes: article.likes + 1 }
          : article
      ));
      if (selectedArticle && selectedArticle.id === articleId) {
        setSelectedArticle(prev => prev ? { ...prev, likes: prev.likes + 1 } : null);
      }
      toast.success('Article liked!');
    } catch (error) {
      console.error('Failed to like article:', error);
      toast.error('Failed to like article');
    }
  };

  const handleSubmitComment = async () => {
    if (!newComment.trim() || !selectedArticle || !user) {
      toast.error('Please log in and enter a comment');
      return;
    }

    try {
      setSubmittingComment(true);
      const comment: NewsComment = {
        content: newComment,
        articleId: selectedArticle.id!,
        userId: user.id!,
        status: 'PENDING',
        createdAt: new Date().toISOString()
      };

      await apiService.createNewsComment(selectedArticle.id!, comment, user.id!);
      setNewComment('');
      toast.success('Comment submitted for moderation');
      // Reload comments
      await loadArticleComments(selectedArticle.id!);
    } catch (error) {
      console.error('Failed to submit comment:', error);
      toast.error('Failed to submit comment');
    } finally {
      setSubmittingComment(false);
    }
  };

  const filteredArticles = articles.filter(article => {
    const matchesSearch = article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         article.summary?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || article.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      'PRODUCTS': 'bg-blue-100 text-blue-800',
      'EVENTS': 'bg-green-100 text-green-800',
      'PARTNERSHIPS': 'bg-purple-100 text-purple-800',
      'UPDATES': 'bg-orange-100 text-orange-800',
      'TECHNICAL': 'bg-gray-100 text-gray-800',
      'SUSTAINABILITY': 'bg-emerald-100 text-emerald-800',
      'MARKET': 'bg-yellow-100 text-yellow-800'
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-white via-horizop-ivory to-horizop-gold/10">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-horizop-gold mx-auto"></div>
              <p className="mt-4 text-horizop-navy">Loading news...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-horizop-ivory to-horizop-gold/10">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <Newspaper className="h-8 w-8 text-horizop-gold" />
            <h1 className="text-4xl font-bold text-horizop-navy">News & Updates</h1>
          </div>
          <p className="text-horizop-navy/70 text-lg">
            Stay informed with the latest news, product updates, and industry insights from Horizop Energy
          </p>
        </div>

        {/* Featured Articles */}
        {featuredArticles.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-horizop-navy mb-4 flex items-center">
              <Star className="h-6 w-6 text-horizop-gold mr-2" />
              Featured Articles
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredArticles.slice(0, 3).map((article) => (
                <Card 
                  key={article.id} 
                  className="bg-white/80 border-horizop-gold/20 hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => handleArticleClick(article)}
                >
                  {article.featuredImage && (
                    <div className="aspect-video bg-gray-200 rounded-t-lg overflow-hidden">
                      <img 
                        src={article.featuredImage} 
                        alt={article.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <CardHeader>
                    <div className="flex items-center justify-between mb-2">
                      <Badge className={getCategoryColor(article.category)}>
                        {article.category}
                      </Badge>
                      <div className="flex items-center space-x-2 text-sm text-gray-500">
                        <Eye className="h-4 w-4" />
                        <span>{article.views}</span>
                        <Heart className="h-4 w-4" />
                        <span>{article.likes}</span>
                      </div>
                    </div>
                    <CardTitle className="text-lg line-clamp-2">{article.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 text-sm line-clamp-3 mb-3">
                      {article.summary || article.content.substring(0, 150) + '...'}
                    </p>
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <div className="flex items-center space-x-1">
                        <Calendar className="h-4 w-4" />
                        <span>{formatDate(article.publishedAt || article.createdAt)}</span>
                      </div>
                      <Button variant="ghost" size="sm" className="text-horizop-gold">
                        Read More <ArrowRight className="h-4 w-4 ml-1" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Search and Filter */}
        <div className="mb-6 flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search news articles..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
            <TabsList className="grid w-full grid-cols-4 md:grid-cols-8">
              {categories.map((category) => (
                <TabsTrigger key={category.value} value={category.value} className="text-xs">
                  {category.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        {/* Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredArticles.map((article) => (
            <Card 
              key={article.id} 
              className="bg-white/80 border-horizop-gold/20 hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => handleArticleClick(article)}
            >
              {article.featuredImage && (
                <div className="aspect-video bg-gray-200 rounded-t-lg overflow-hidden">
                  <img 
                    src={article.featuredImage} 
                    alt={article.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <CardHeader>
                <div className="flex items-center justify-between mb-2">
                  <Badge className={getCategoryColor(article.category)}>
                    {article.category}
                  </Badge>
                  <div className="flex items-center space-x-2 text-sm text-gray-500">
                    <Eye className="h-4 w-4" />
                    <span>{article.views}</span>
                    <Heart className="h-4 w-4" />
                    <span>{article.likes}</span>
                  </div>
                </div>
                <CardTitle className="text-lg line-clamp-2">{article.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 text-sm line-clamp-3 mb-3">
                  {article.summary || article.content.substring(0, 150) + '...'}
                </p>
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <div className="flex items-center space-x-1">
                    <Calendar className="h-4 w-4" />
                    <span>{formatDate(article.publishedAt || article.createdAt)}</span>
                  </div>
                  <Button variant="ghost" size="sm" className="text-horizop-gold">
                    Read More <ArrowRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredArticles.length === 0 && (
          <div className="text-center py-12">
            <Newspaper className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">No articles found</h3>
            <p className="text-gray-500">Try adjusting your search or filter criteria</p>
          </div>
        )}

        {/* Article Detail Modal */}
        {selectedArticle && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <Badge className={getCategoryColor(selectedArticle.category)}>
                      {selectedArticle.category}
                    </Badge>
                    <span className="text-sm text-gray-500">
                      {formatDate(selectedArticle.publishedAt || selectedArticle.createdAt)}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedArticle(null)}
                  >
                    ✕
                  </Button>
                </div>

                <h1 className="text-3xl font-bold text-horizop-navy mb-4">
                  {selectedArticle.title}
                </h1>

                {selectedArticle.featuredImage && (
                  <div className="aspect-video bg-gray-200 rounded-lg overflow-hidden mb-6">
                    <img 
                      src={selectedArticle.featuredImage} 
                      alt={selectedArticle.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <div className="prose max-w-none mb-6">
                  <div dangerouslySetInnerHTML={{ __html: selectedArticle.content }} />
                </div>

                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <div className="flex items-center space-x-1">
                      <Eye className="h-4 w-4" />
                      <span>{selectedArticle.views} views</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Heart className="h-4 w-4" />
                      <span>{selectedArticle.likes} likes</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <MessageSquare className="h-4 w-4" />
                      <span>{comments.length} comments</span>
                    </div>
                  </div>
                  <Button
                    onClick={() => handleLikeArticle(selectedArticle.id!)}
                    className="bg-horizop-gold text-horizop-navy hover:bg-horizop-navy hover:text-horizop-gold"
                  >
                    <Heart className="h-4 w-4 mr-2" />
                    Like
                  </Button>
                </div>

                {/* Comments Section */}
                <div className="border-t pt-6">
                  <h3 className="text-xl font-semibold mb-4">Comments</h3>
                  
                  {user && (
                    <div className="mb-6">
                      <textarea
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Write a comment..."
                        className="w-full p-3 border border-gray-300 rounded-lg resize-none"
                        rows={3}
                      />
                      <div className="flex justify-end mt-2">
                        <Button
                          onClick={handleSubmitComment}
                          disabled={submittingComment || !newComment.trim()}
                          className="bg-horizop-gold text-horizop-navy hover:bg-horizop-navy hover:text-horizop-gold"
                        >
                          {submittingComment ? 'Submitting...' : 'Submit Comment'}
                        </Button>
                      </div>
                    </div>
                  )}

                  <div className="space-y-4">
                    {comments.map((comment) => (
                      <div key={comment.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center space-x-2 mb-2">
                          <User className="h-5 w-5 text-gray-400" />
                          <span className="font-medium">
                            {comment.user?.firstName} {comment.user?.lastName}
                          </span>
                          <span className="text-sm text-gray-500">
                            {formatDate(comment.createdAt)}
                          </span>
                        </div>
                        <p className="text-gray-700">{comment.content}</p>
                      </div>
                    ))}
                  </div>

                  {comments.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      <MessageSquare className="h-12 w-12 mx-auto mb-2 text-gray-400" />
                      <p>No comments yet. Be the first to comment!</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default NewsPage;
